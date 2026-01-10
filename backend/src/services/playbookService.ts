import path from 'node:path';
import { prisma } from '../lib/prisma.js';
import { puppeteerFingerprintService } from './puppeteerFingerprintService.js';
import { executeAction } from './automationExecutor.js';
import { recordVideoFromScreenshots } from './videoRecordingService.js';
import type { PlaybackOptions, PlaybackResult, RecordedAction } from '../types/automation.js';

const DEFAULT_OPTIONS: Required<Pick<PlaybackOptions, 'headless' | 'slowMo' | 'timeout' | 'retryFailed' | 'maxRetries' | 'screenshot' | 'video'>> = {
  headless: true,
  slowMo: 0,
  timeout: 30_000,
  retryFailed: true,
  maxRetries: 2,
  screenshot: true,
  video: false,
};

function mergeOptions(options?: PlaybackOptions): PlaybackOptions & typeof DEFAULT_OPTIONS {
  return {
    ...DEFAULT_OPTIONS,
    ...(options ?? {}),
  };
}

function nowMs() {
  return Date.now();
}

function safeJson(input: unknown) {
  if (input === null || input === undefined) return undefined;
  return input as any;
}

function dbActionToRecordedAction(action: any): RecordedAction {
  return {
    id: action.id,
    type: action.type,
    timestamp: action.timestamp ?? 0,
    duration: action.duration ?? undefined,
    target: safeJson(action.target),
    value: action.value ?? undefined,
    url: action.url ?? undefined,
    waitTime: action.waitTime ?? undefined,
    scrollX: action.scrollX ?? undefined,
    scrollY: action.scrollY ?? undefined,
  } as RecordedAction;
}

export class PlaybookService {
  async runAutomation(
    automationId: string,
    userId: string,
    options?: PlaybackOptions
  ): Promise<{ runId: string }> {
    const merged = mergeOptions(options);

    const automation = await prisma.automation.findFirst({
      where: { id: automationId, userId },
    });

    if (!automation) {
      throw new Error('Automation not found');
    }

    const profileId = automation.profileId;
    if (!profileId) {
      throw new Error('Automation has no profileId');
    }

    const profile = await prisma.profile.findFirst({
      where: { id: profileId, userId },
    });

    if (!profile || !profile.fingerprint) {
      throw new Error('Profile or fingerprint not found');
    }

    const actionsDb = await prisma.recordedAction.findMany({
      where: { automationId },
      orderBy: { order: 'asc' },
    });

    const actions: RecordedAction[] = actionsDb.length
      ? actionsDb.map(dbActionToRecordedAction)
      : ((automation.recordedActions as any) ?? []);

    const run = await prisma.automationRun.create({
      data: {
        automationId,
        status: 'running',
        startTime: new Date(),
        logs: [],
      },
    });

    // Execute in background (fire-and-forget), but keep errors observable in logs.
    void this.executeRun({
      runId: run.id,
      automationId,
      profileId,
      fingerprint: profile.fingerprint as any,
      actions,
      options: merged,
    });

    return { runId: run.id };
  }

  private async executeRun(input: {
    runId: string;
    automationId: string;
    profileId: string;
    fingerprint: any;
    actions: RecordedAction[];
    options: PlaybackOptions & typeof DEFAULT_OPTIONS;
  }): Promise<void> {
    const startMs = nowMs();
    const logOutput: string[] = [];

    const options = {
      ...input.options,
      screenshot: input.options.screenshot || input.options.video,
    };

    const screenshotsForVideo: Array<{ index: number; pngBase64: string }> = [];

    const pushLog = async (line: string) => {
      logOutput.push(line);
      // keep DB updated periodically for progress UI
      if (logOutput.length % 10 === 0) {
        await prisma.automationRun.update({
          where: { id: input.runId },
          data: { logs: logOutput },
        });
      }
    };

    let browserId: string | null = null;
    let successCount = 0;
    let failureCount = 0;
    let runStatus: 'completed' | 'failed' | 'paused' = 'completed';

    try {
      browserId = `run_${input.runId}`;

      const browser = await puppeteerFingerprintService.launchBrowserWithFingerprint(browserId, {
        fingerprint: input.fingerprint,
        launchOptions: {
          headless: options.headless,
        },
      });

      const page = await puppeteerFingerprintService.createPageWithFingerprint(browser, input.fingerprint);

      await pushLog(`Run started: ${input.automationId}`);

      const actionResults: PlaybackResult['actions'] = [];
      let abort = false;

      for (let i = 0; i < input.actions.length; i++) {
        const action = input.actions[i];
        const actionLabel = `${i + 1}/${input.actions.length} ${action.type} (${action.id})`;

        if (abort) {
          const skipped = {
            actionId: action.id,
            type: action.type,
            status: 'skipped' as const,
            duration: 0,
          };
          actionResults.push(skipped);
          await prisma.automationRunAction.create({
            data: {
              runId: input.runId,
              actionId: skipped.actionId,
              status: skipped.status,
              duration: skipped.duration,
            },
          });
          continue;
        }

        await pushLog(`▶ ${actionLabel}`);

        const maxRetries = options.retryFailed ? options.maxRetries : 0;
        let attempt = 0;
        let lastError: string | undefined;
        let lastScreenshot: string | undefined;
        let lastDuration = 0;
        let success = false;

        while (attempt <= maxRetries) {
          if (attempt > 0) {
            await pushLog(`↻ retry ${attempt}/${maxRetries} for action ${action.id}`);
          }

          const result = await executeAction(page, action, options);
          lastDuration = result.duration;
          lastScreenshot = result.screenshot;

          if (result.success) {
            success = true;
            break;
          }

          lastError = result.error;
          attempt += 1;
        }

        if (options.slowMo > 0) {
          await page.waitForTimeout(options.slowMo);
        }

        if (lastScreenshot && options.video) {
          screenshotsForVideo.push({ index: i + 1, pngBase64: lastScreenshot });
        }

        if (success) {
          successCount += 1;
          await pushLog(`✓ success ${actionLabel} (${lastDuration}ms)`);
          actionResults.push({
            actionId: action.id,
            type: action.type,
            status: 'success',
            duration: lastDuration,
            ...(lastScreenshot ? { screenshot: lastScreenshot } : {}),
          });
        } else {
          failureCount += 1;
          await pushLog(`✗ failed ${actionLabel}: ${lastError ?? 'Unknown error'}`);
          actionResults.push({
            actionId: action.id,
            type: action.type,
            status: 'failed',
            error: lastError,
            duration: lastDuration,
            ...(lastScreenshot ? { screenshot: lastScreenshot } : {}),
          });

          abort = true;
          runStatus = 'failed';
        }

        // Persist action result row
        const status = actionResults[actionResults.length - 1];
        await prisma.automationRunAction.create({
          data: {
            runId: input.runId,
            actionId: status.actionId,
            status: status.status,
            error: status.error,
            duration: status.duration,
            screenshot: status.screenshot,
          },
        });
      }

      let videoUrl: string | undefined;
      if (options.video && screenshotsForVideo.length > 1) {
        try {
          const outputPath = path.join(process.cwd(), 'tmp', 'videos', `${input.runId}.mp4`);
          const recorded = await recordVideoFromScreenshots(screenshotsForVideo, outputPath, { fps: 1 });
          videoUrl = recorded.videoPath;
          await pushLog(`🎬 video recorded: ${recorded.videoPath} (${recorded.size} bytes)`);
        } catch (e) {
          await pushLog(`⚠ video recording failed: ${e instanceof Error ? e.message : 'Unknown error'}`);
        }
      }

      const endTime = new Date();
      const duration = nowMs() - startMs;

      await prisma.automationRun.update({
        where: { id: input.runId },
        data: {
          status: runStatus,
          endTime,
          duration,
          successCount,
          failureCount,
          videoUrl,
          logs: logOutput,
        },
      });

      await prisma.automation.update({
        where: { id: input.automationId },
        data: {
          lastRunAt: endTime,
          runCount: { increment: 1 },
          successCount: { increment: runStatus === 'completed' ? 1 : 0 },
          failureCount: { increment: runStatus === 'failed' ? 1 : 0 },
        },
      });

      await pushLog(`Run finished: ${runStatus} (${duration}ms)`);

      // Update logs after completion
      await prisma.automationRun.update({
        where: { id: input.runId },
        data: {
          logs: logOutput,
        },
      });
    } catch (e) {
      const endTime = new Date();
      const duration = nowMs() - startMs;
      const msg = e instanceof Error ? e.message : 'Unknown error';

      await prisma.automationRun.update({
        where: { id: input.runId },
        data: {
          status: 'failed',
          endTime,
          duration,
          successCount,
          failureCount: failureCount || 1,
          logs: [...logOutput, `Fatal error: ${msg}`],
        },
      });
    } finally {
      if (browserId) {
        try {
          await puppeteerFingerprintService.closeBrowser(browserId);
        } catch {
          // ignore
        }
      }
    }
  }
}

export const playbookService = new PlaybookService();

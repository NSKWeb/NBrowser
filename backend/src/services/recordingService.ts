import { v4 as uuidv4 } from 'uuid';
import type { Page } from 'puppeteer';
import { puppeteerFingerprintService } from './puppeteerFingerprintService.js';
import type { RecordedAction, RecordedActionType } from '../types/automation.js';

interface RecordingSession {
  id: string;
  userId: string;
  profileId: string;
  startedAt: number;
  browserId: string;
  page: Page;
  actions: RecordedAction[];
  lastEventAt?: number;
}

const WAIT_GAP_THRESHOLD_MS = 1500;
const TYPE_DEBOUNCE_MS = 600;

function isActionType(type: any): type is RecordedActionType {
  return (
    type === 'click' ||
    type === 'type' ||
    type === 'navigate' ||
    type === 'wait' ||
    type === 'scroll' ||
    type === 'submit' ||
    type === 'select' ||
    type === 'hover' ||
    type === 'screenshot'
  );
}

export class RecordingService {
  private sessions = new Map<string, RecordingSession>();

  async startRecording(input: {
    userId: string;
    profileId: string;
    fingerprint: any;
    url?: string;
  }): Promise<{ sessionId: string }> {
    const sessionId = uuidv4();
    const browserId = `rec_${sessionId}`;

    const browser = await puppeteerFingerprintService.launchBrowserWithFingerprint(browserId, {
      fingerprint: input.fingerprint,
      launchOptions: {
        headless: false,
      },
    });

    const page = await puppeteerFingerprintService.createPageWithFingerprint(browser, input.fingerprint);

    const session: RecordingSession = {
      id: sessionId,
      userId: input.userId,
      profileId: input.profileId,
      startedAt: Date.now(),
      browserId,
      page,
      actions: [],
    };

    this.sessions.set(sessionId, session);

    await this.attachNavigationListener(sessionId, page);
    await this.injectRecorder(sessionId, page);

    if (input.url) {
      await page.goto(input.url, { waitUntil: 'networkidle2' });
    }

    return { sessionId };
  }

  async stopRecording(sessionId: string): Promise<{ actions: RecordedAction[]; profileId: string }> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error('Recording session not found');
    }

    this.sessions.delete(sessionId);

    try {
      await puppeteerFingerprintService.closeBrowser(session.browserId);
    } catch {
      // ignore
    }

    return { actions: session.actions, profileId: session.profileId };
  }

  getSession(sessionId: string) {
    return this.sessions.get(sessionId);
  }

  private async attachNavigationListener(sessionId: string, page: Page) {
    page.on('framenavigated', (frame) => {
      if (frame === page.mainFrame()) {
        void this.addAction(sessionId, {
          type: 'navigate',
          url: frame.url(),
          timestamp: Date.now(),
        });
      }
    });
  }

  private async injectRecorder(sessionId: string, page: Page) {
    const fnName = `__nikaRecordAction_${sessionId.replace(/-/g, '_')}`;

    await page.exposeFunction(fnName, async (payload: any) => {
      await this.addAction(sessionId, payload);
    });

    await page.evaluateOnNewDocument((recordFnName: string) => {
      const isTextInput = (el: Element) => {
        if (!(el instanceof HTMLElement)) return false;
        const tag = el.tagName.toLowerCase();
        if (tag === 'textarea') return true;
        if (tag === 'input') {
          const type = (el as HTMLInputElement).type;
          return !['checkbox', 'radio', 'button', 'submit', 'reset', 'file'].includes(type);
        }
        return (el as any).isContentEditable === true;
      };

      const getXPath = (el: Element) => {
        const parts: string[] = [];
        let current: Element | null = el;
        while (current && current.nodeType === 1 && current !== document.documentElement) {
          const tag = current.tagName.toLowerCase();
          const siblings = current.parentElement
            ? Array.from(current.parentElement.children).filter((c) => c.tagName === current!.tagName)
            : [];
          const idx = siblings.length > 1 ? siblings.indexOf(current) + 1 : 1;
          const segment = siblings.length > 1 ? `${tag}[${idx}]` : tag;
          parts.unshift(segment);
          current = current.parentElement;
        }
        return '/' + parts.join('/');
      };

      const cssEscape = (value: string) => {
        try {
          return (CSS as any).escape(value);
        } catch {
          return value.replace(/([ #;?%&,.+*~\':!^$\[\]()=>|\/@])/g, '\\$1');
        }
      };

      const getUniqueCssSelector = (el: Element) => {
        if (!(el instanceof Element)) return '';

        if ((el as HTMLElement).id) {
          const idSel = `#${cssEscape((el as HTMLElement).id)}`;
          try {
            if (document.querySelectorAll(idSel).length === 1) return idSel;
          } catch {
            // ignore
          }
        }

        const attrPriority = ['data-testid', 'data-test', 'data-qa', 'aria-label', 'name'];
        for (const attr of attrPriority) {
          const val = el.getAttribute(attr);
          if (val) {
            const sel = `${el.tagName.toLowerCase()}[${attr}="${val.replace(/"/g, '\\"')}"]`;
            try {
              if (document.querySelectorAll(sel).length === 1) return sel;
            } catch {
              // ignore
            }
          }
        }

        const segments: string[] = [];
        let current: Element | null = el;
        while (current && current.nodeType === 1 && current !== document.body) {
          let segment = current.tagName.toLowerCase();

          const classList = Array.from(current.classList).filter((c) => !c.startsWith('css-'));
          if (classList.length > 0) {
            segment += '.' + classList.slice(0, 3).map(cssEscape).join('.');
          }

          const parent = current.parentElement;
          if (parent) {
            const siblings = Array.from(parent.children).filter((c) => c.tagName === current!.tagName);
            if (siblings.length > 1) {
              const idx = siblings.indexOf(current) + 1;
              segment += `:nth-of-type(${idx})`;
            }
          }

          segments.unshift(segment);
          const selector = segments.join(' > ');
          try {
            if (document.querySelectorAll(selector).length === 1) return selector;
          } catch {
            // ignore
          }

          current = current.parentElement;
        }

        return segments.join(' > ');
      };

      const send = (payload: any) => {
        const fn = (window as any)[recordFnName];
        if (typeof fn === 'function') {
          fn(payload);
        }
      };

      document.addEventListener(
        'click',
        (e) => {
          const target = e.target as Element | null;
          if (!target) return;
          const selector = getUniqueCssSelector(target);
          const xpath = getXPath(target);

          send({
            type: 'click',
            timestamp: Date.now(),
            target: {
              selector,
              xpath,
              text: (target as HTMLElement).innerText?.slice(0, 120),
              coordinates: {
                x: (e as MouseEvent).clientX,
                y: (e as MouseEvent).clientY,
              },
            },
          });
        },
        true
      );

      const onInput = (e: Event) => {
        const target = e.target as Element | null;
        if (!target || !isTextInput(target)) return;

        const selector = getUniqueCssSelector(target);
        const xpath = getXPath(target);
        const value = (target as any).value ?? (target as HTMLElement).innerText ?? '';

        send({
          type: 'type',
          timestamp: Date.now(),
          target: {
            selector,
            xpath,
          },
          value,
        });
      };

      document.addEventListener('input', onInput, true);
      document.addEventListener('change', onInput, true);

      document.addEventListener(
        'submit',
        (e) => {
          const target = e.target as Element | null;
          if (!target) return;
          const selector = getUniqueCssSelector(target);
          const xpath = getXPath(target);

          send({
            type: 'submit',
            timestamp: Date.now(),
            target: { selector, xpath },
          });
        },
        true
      );

      let lastScrollAt = 0;
      window.addEventListener(
        'scroll',
        () => {
          const now = Date.now();
          if (now - lastScrollAt < 500) return;
          lastScrollAt = now;

          send({
            type: 'scroll',
            timestamp: now,
            scrollX: window.scrollX,
            scrollY: window.scrollY,
          });
        },
        true
      );
    }, fnName);
  }

  private async addAction(sessionId: string, payload: any): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    if (!payload || !isActionType(payload.type)) return;

    const timestamp = typeof payload.timestamp === 'number' ? payload.timestamp : Date.now();

    // Insert waits between meaningful actions.
    if (session.lastEventAt && timestamp - session.lastEventAt > WAIT_GAP_THRESHOLD_MS) {
      session.actions.push({
        id: uuidv4(),
        type: 'wait',
        timestamp: session.lastEventAt + 1,
        waitTime: timestamp - session.lastEventAt,
      });
    }

    // Debounce typing events (they can be very noisy).
    const last = session.actions[session.actions.length - 1];
    if (
      payload.type === 'type' &&
      last?.type === 'type' &&
      last.target?.selector &&
      payload.target?.selector &&
      last.target.selector === payload.target.selector &&
      timestamp - last.timestamp < TYPE_DEBOUNCE_MS
    ) {
      last.value = payload.value;
      last.timestamp = timestamp;
      session.lastEventAt = timestamp;
      return;
    }

    const action: RecordedAction = {
      id: uuidv4(),
      type: payload.type,
      timestamp,
      duration: typeof payload.duration === 'number' ? payload.duration : undefined,
      target: payload.target,
      value: payload.value,
      url: payload.url,
      waitTime: payload.waitTime,
      scrollX: payload.scrollX,
      scrollY: payload.scrollY,
      screenshot: payload.screenshot,
      error: payload.error,
    };

    session.actions.push(action);
    session.lastEventAt = timestamp;
  }
}

export const recordingService = new RecordingService();

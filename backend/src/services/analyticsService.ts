import { PrismaClient } from '@prisma/client';
import type { AnalyticsSnapshot, AutomationRun } from '@prisma/client';

export interface AutomationMetrics {
  automationId: string;
  totalRuns: number;
  successfulRuns: number;
  failedRuns: number;
  successRate: number; // percentage
  
  // Timing
  averageDuration: number; // ms
  minDuration: number;
  maxDuration: number;
  
  // Errors
  commonErrors: Array<{
    error: string;
    count: number;
    lastOccurred: Date;
  }>;
  
  // Trends
  dailyRuns: number;
  weeklyRuns: number;
  monthlyRuns: number;
  
  // Recent Performance
  last7DaysSuccessRate: number;
  last30DaysSuccessRate: number;
  trend: 'improving' | 'declining' | 'stable';
  
  // Performance Breakdown
  actionMetrics: Array<{
    actionType: string;
    averageDuration: number;
    failureRate: number;
    count: number;
  }>;
  
  profileMetrics: Array<{
    profileId: string;
    successRate: number;
    averageDuration: number;
    runCount: number;
  }>;
}

export interface ExecutionReport {
  runId: string;
  automationId: string;
  profileId: string | null;
  startTime: Date;
  endTime: Date | null;
  duration: number | null;
  
  status: 'completed' | 'failed' | 'paused' | 'running';
  successCount: number;
  failureCount: number;
  skippedCount: number;
  
  actions: Array<{
    actionId: string;
    actionType: string;
    status: 'success' | 'failed' | 'skipped';
    duration: number | null;
    error?: string;
    screenshot?: string;
    timestamp: Date;
  }>;
  
  systemInfo: {
    userAgent: string | null;
    screenResolution: string | null;
    timezone: string | null;
    memoryUsed: number | null;
    cpuUsage: number | null;
  };
  
  videoUrl?: string;
  logs: string[];
  tags?: string[];
}

export class AnalyticsService {
  constructor(private prisma: PrismaClient) {}

  async calculateMetrics(automationId: string): Promise<AutomationMetrics> {
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Get all runs for the automation
    const runs = await this.prisma.automationRun.findMany({
      where: { automationId },
      include: {
        actions: true,
      },
      orderBy: { startTime: 'desc' },
    });

    // Calculate basic metrics
    const totalRuns = runs.length;
    const successfulRuns = runs.filter(r => r.status === 'completed').length;
    const failedRuns = runs.filter(r => r.status === 'failed').length;
    const successRate = totalRuns > 0 ? (successfulRuns / totalRuns) * 100 : 0;

    // Calculate timing metrics
    const durations = runs
      .filter(r => r.duration !== null)
      .map(r => r.duration!);
    
    const averageDuration = durations.length > 0 
      ? durations.reduce((sum, d) => sum + d, 0) / durations.length 
      : 0;
    const minDuration = durations.length > 0 ? Math.min(...durations) : 0;
    const maxDuration = durations.length > 0 ? Math.max(...durations) : 0;

    // Calculate recent performance
    const last7DaysRuns = runs.filter(r => r.startTime >= sevenDaysAgo);
    const last30DaysRuns = runs.filter(r => r.startTime >= thirtyDaysAgo);
    
    const last7DaysSuccessRate = last7DaysRuns.length > 0
      ? (last7DaysRuns.filter(r => r.status === 'completed').length / last7DaysRuns.length) * 100
      : 0;
    
    const last30DaysSuccessRate = last30DaysRuns.length > 0
      ? (last30DaysRuns.filter(r => r.status === 'completed').length / last30DaysRuns.length) * 100
      : 0;

    // Calculate trend
    const trend = this.calculateTrend(last30DaysRuns);

    // Calculate action metrics
    const actionMetrics = this.calculateActionMetrics(runs);

    // Calculate profile metrics (if profile data exists)
    const profiles = await this.prisma.profile.findMany({
      where: { automations: { some: { id: automationId } } },
    });
    
    const profileMetrics = await Promise.all(
      profiles.map(async (profile) => {
        const profileRuns = runs.filter(r => r.automationId === automationId);
        const profileSuccessRate = profileRuns.length > 0
          ? (profileRuns.filter(r => r.status === 'completed').length / profileRuns.length) * 100
          : 0;
        const profileAvgDuration = profileRuns
          .filter(r => r.duration !== null)
          .reduce((sum, r) => sum + (r.duration || 0), 0) / 
          (profileRuns.filter(r => r.duration !== null).length || 1);

        return {
          profileId: profile.id,
          successRate: profileSuccessRate,
          averageDuration: profileAvgDuration,
          runCount: profileRuns.length,
        };
      })
    );

    // Get common errors
    const commonErrors = this.calculateCommonErrors(runs);

    return {
      automationId,
      totalRuns,
      successfulRuns,
      failedRuns,
      successRate,
      averageDuration,
      minDuration,
      maxDuration,
      dailyRuns: runs.filter(r => r.startTime >= new Date(now.getTime() - 24 * 60 * 60 * 1000)).length,
      weeklyRuns: runs.filter(r => r.startTime >= new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)).length,
      monthlyRuns: runs.filter(r => r.startTime >= new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)).length,
      last7DaysSuccessRate,
      last30DaysSuccessRate,
      trend,
      actionMetrics,
      profileMetrics,
      commonErrors,
    };
  }

  private calculateTrend(runs: AutomationRun[]): 'improving' | 'declining' | 'stable' {
    if (runs.length < 2) return 'stable';

    // Split into two halves and compare success rates
    const midpoint = Math.floor(runs.length / 2);
    const recentRuns = runs.slice(0, midpoint);
    const olderRuns = runs.slice(midpoint);

    const recentSuccessRate = recentRuns.filter(r => r.status === 'completed').length / recentRuns.length;
    const olderSuccessRate = olderRuns.filter(r => r.status === 'completed').length / olderRuns.length;

    const difference = recentSuccessRate - olderSuccessRate;

    if (difference > 0.05) return 'improving';
    if (difference < -0.05) return 'declining';
    return 'stable';
  }

  private calculateActionMetrics(runs: AutomationRun[]): Array<{
    actionType: string;
    averageDuration: number;
    failureRate: number;
    count: number;
  }> {
    const actionStats: Record<string, { totalDuration: number; failureCount: number; successCount: number }> = {};
    const actionCounts: Record<string, number> = {};

    runs.forEach(run => {
      run.actions.forEach(action => {
        const actionType = action.actionId.split('_')[0] || 'unknown';
        
        if (!actionStats[actionType]) {
          actionStats[actionType] = { totalDuration: 0, failureCount: 0, successCount: 0 };
          actionCounts[actionType] = 0;
        }

        actionCounts[actionType]++;
        if (action.duration) {
          actionStats[actionType].totalDuration += action.duration;
        }
        
        if (action.status === 'failed') {
          actionStats[actionType].failureCount++;
        } else {
          actionStats[actionType].successCount++;
        }
      });
    });

    return Object.entries(actionStats).map(([actionType, stats]) => ({
      actionType,
      averageDuration: stats.totalDuration / (actionCounts[actionType] || 1),
      failureRate: (stats.failureCount / (actionCounts[actionType] || 1)) * 100,
      count: actionCounts[actionType],
    }));
  }

  private calculateCommonErrors(runs: AutomationRun[]): Array<{
    error: string;
    count: number;
    lastOccurred: Date;
  }> {
    const errorCounts: Record<string, { count: number; lastOccurred: Date }> = {};

    runs.forEach(run => {
      if (run.actions.length > 0) {
        run.actions.forEach(action => {
          if (action.error) {
            if (!errorCounts[action.error]) {
              errorCounts[action.error] = { count: 0, lastOccurred: run.startTime };
            }
            errorCounts[action.error].count++;
            if (run.startTime > errorCounts[action.error].lastOccurred) {
              errorCounts[action.error].lastOccurred = run.startTime;
            }
          }
        });
      }
    });

    return Object.entries(errorCounts)
      .sort(([, a], [, b]) => b.count - a.count)
      .slice(0, 10)
      .map(([error, data]) => ({
        error,
        count: data.count,
        lastOccurred: data.lastOccurred,
      }));
  }

  async getExecutionReport(runId: string): Promise<ExecutionReport> {
    const run = await this.prisma.automationRun.findUnique({
      where: { id: runId },
      include: {
        automation: true,
        actions: true,
      },
    });

    if (!run) {
      throw new Error(`Run ${runId} not found`);
    }

    const automation = run.automation;

    return {
      runId: run.id,
      automationId: run.automationId,
      profileId: automation.profileId || null,
      startTime: run.startTime,
      endTime: run.endTime,
      duration: run.duration,
      status: run.status as 'completed' | 'failed' | 'paused' | 'running',
      successCount: run.successCount,
      failureCount: run.failureCount,
      skippedCount: 0, // This might need adjustment based on actual data
      actions: run.actions.map(action => ({
        actionId: action.actionId,
        actionType: action.actionId.split('_')[0] || 'unknown',
        status: action.status as 'success' | 'failed' | 'skipped',
        duration: action.duration,
        error: action.error || undefined,
        screenshot: action.screenshot || undefined,
        timestamp: action.createdAt,
      })),
      systemInfo: {
        userAgent: null, // These would need to be captured during execution
        screenResolution: null,
        timezone: null,
        memoryUsed: null,
        cpuUsage: null,
      },
      videoUrl: run.videoUrl || undefined,
      logs: run.logs || [],
    };
  }

  async storeMetricsSnapshot(automationId: string): Promise<void> {
    const metrics = await this.calculateMetrics(automationId);
    
    await this.prisma.analyticsSnapshot.create({
      data: {
        automationId,
        totalRuns: metrics.totalRuns,
        successfulRuns: metrics.successfulRuns,
        failedRuns: metrics.failedRuns,
        successRate: metrics.successRate,
        averageDuration: Math.round(metrics.averageDuration),
        minDuration: metrics.minDuration,
        maxDuration: metrics.maxDuration,
        trend: metrics.trend,
        dailyRuns: metrics.dailyRuns,
        weeklyRuns: metrics.weeklyRuns,
        monthlyRuns: metrics.monthlyRuns,
        last7DaysSuccessRate: metrics.last7DaysSuccessRate,
        last30DaysSuccessRate: metrics.last30DaysSuccessRate,
        actionMetrics: metrics.actionMetrics,
        profileMetrics: metrics.profileMetrics,
        commonErrors: metrics.commonErrors,
      },
    });
  }

  async getHistoricalMetrics(
    automationId: string,
    startDate: Date,
    endDate: Date
  ): Promise<AnalyticsSnapshot[]> {
    return this.prisma.analyticsSnapshot.findMany({
      where: {
        automationId,
        timestamp: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { timestamp: 'asc' },
    });
  }
}
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { body, query, param, validationResult } from 'express-validator';
import { authenticateToken } from '../middleware/auth.js';
import { AnalyticsService } from '../services/analyticsService.js';
import { ReportService } from '../services/reportService.js';

const router = Router();

// Initialize services
const prisma = new PrismaClient();
const analyticsService = new AnalyticsService(prisma);
const reportService = new ReportService(prisma, analyticsService);

// Error handler middleware
const handleValidationErrors = (req: any, res: any, next: any) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// GET /api/analytics/metrics/:automationId
// Get current metrics for automation
router.get(
  '/metrics/:automationId',
  authenticateToken,
  param('automationId').isString(),
  handleValidationErrors,
  async (req, res) => {
    try {
      const { automationId } = req.params;
      const metrics = await analyticsService.calculateMetrics(automationId);
      
      res.json({
        success: true,
        data: metrics,
      });
    } catch (error) {
      console.error('Error fetching metrics:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch metrics',
      });
    }
  }
);

// GET /api/analytics/metrics/:automationId/history
// Get historical metrics for automation
router.get(
  '/metrics/:automationId/history',
  authenticateToken,
  [
    param('automationId').isString(),
    query('startDate').isISO8601().toDate(),
    query('endDate').isISO8601().toDate(),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { automationId } = req.params;
      const startDate = new Date(req.query.startDate as string);
      const endDate = new Date(req.query.endDate as string);
      
      const metrics = await analyticsService.getHistoricalMetrics(automationId, startDate, endDate);
      
      res.json({
        success: true,
        data: metrics,
      });
    } catch (error) {
      console.error('Error fetching historical metrics:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch historical metrics',
      });
    }
  }
);

// GET /api/analytics/insights/:automationId
// Get performance insights for automation
router.get(
  '/insights/:automationId',
  authenticateToken,
  param('automationId').isString(),
  handleValidationErrors,
  async (req, res) => {
    try {
      const { automationId } = req.params;
      const metrics = await analyticsService.calculateMetrics(automationId);
      
      const insights = generateInsights(metrics);
      
      res.json({
        success: true,
        data: insights,
      });
    } catch (error) {
      console.error('Error generating insights:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate insights',
      });
    }
  }
);

// POST /api/analytics/snapshot/:automationId
// Store current metrics snapshot
router.post(
  '/snapshot/:automationId',
  authenticateToken,
  param('automationId').isString(),
  handleValidationErrors,
  async (req, res) => {
    try {
      const { automationId } = req.params;
      await analyticsService.storeMetricsSnapshot(automationId);
      
      res.json({
        success: true,
        message: 'Metrics snapshot stored successfully',
      });
    } catch (error) {
      console.error('Error storing metrics snapshot:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to store metrics snapshot',
      });
    }
  }
);

// GET /api/reports/generate
// Generate a new report
router.post(
  '/reports/generate',
  authenticateToken,
  [
    body('type').isIn(['execution', 'summary', 'trend', 'comparison']),
    body('format').isIn(['pdf', 'csv', 'json']),
    body('timeRange').isObject(),
    body('timeRange.start').isISO8601().toDate(),
    body('timeRange.end').isISO8601().toDate(),
    body('filters').optional().isObject(),
    body('metadata').optional().isObject(),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const userId = req.user!.id;
      const config = req.body as {
        type: 'execution' | 'summary' | 'trend' | 'comparison';
        format: 'pdf' | 'csv' | 'json';
        timeRange: { start: Date; end: Date };
        filters?: any;
        metadata?: any;
      };
      
      const report = await reportService.generateReport(config, userId);
      
      res.json({
        success: true,
        data: report,
      });
    } catch (error) {
      console.error('Error generating report:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate report',
      });
    }
  }
);

// GET /api/reports
// List user's reports
router.get(
  '/reports',
  authenticateToken,
  [
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('offset').optional().isInt({ min: 0 }),
    query('format').optional().isIn(['pdf', 'csv', 'json']),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const userId = req.user!.id;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const reports = await reportService.getReportHistory(userId, limit, offset);
      
      res.json({
        success: true,
        data: reports,
      });
    } catch (error) {
      console.error('Error fetching reports:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch reports',
      });
    }
  }
);

// GET /api/reports/:reportId
// Get specific report details
router.get(
  '/reports/:reportId',
  authenticateToken,
  param('reportId').isString(),
  handleValidationErrors,
  async (req, res) => {
    try {
      const { reportId } = req.params;
      const report = await prisma.report.findUnique({
        where: { id: reportId },
      });
      
      if (!report) {
        return res.status(404).json({
          success: false,
          error: 'Report not found',
        });
      }
      
      res.json({
        success: true,
        data: report,
      });
    } catch (error) {
      console.error('Error fetching report:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch report',
      });
    }
  }
);

// DELETE /api/reports/:reportId
// Delete a report
router.delete(
  '/reports/:reportId',
  authenticateToken,
  param('reportId').isString(),
  handleValidationErrors,
  async (req, res) => {
    try {
      const { reportId } = req.params;
      await reportService.deleteReport(reportId);
      
      res.json({
        success: true,
        message: 'Report deleted successfully',
      });
    } catch (error) {
      console.error('Error deleting report:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete report',
      });
    }
  }
);

// Performance insights generator
interface Insight {
  type: 'warning' | 'info' | 'success';
  title: string;
  description: string;
  recommendation?: string;
  severity?: 'critical' | 'high' | 'medium' | 'low';
}

function generateInsights(metrics: any): Insight[] {
  const insights: Insight[] = [];
  
  // High failure rate
  if (metrics.successRate < 90) {
    insights.push({
      type: 'warning',
      title: 'Low Success Rate',
      description: `Success rate is ${metrics.successRate.toFixed(2)}%, below target of 95%`,
      recommendation: 'Review recent failed runs and check for pattern changes',
      severity: 'high',
    });
  }
  
  // Slow execution
  if (metrics.averageDuration > 10000) {
    insights.push({
      type: 'info',
      title: 'Slow Execution',
      description: `Average execution time is ${(metrics.averageDuration / 1000).toFixed(2)}s`,
      recommendation: 'Consider optimizing automation steps or page load times',
      severity: 'medium',
    });
  }
  
  // Trending down
  if (metrics.trend === 'declining') {
    insights.push({
      type: 'warning',
      title: 'Performance Degrading',
      description: 'Performance metrics are declining over time',
      recommendation: 'Investigate recent changes or environmental factors',
      severity: 'high',
    });
  }
  
  // Positive trend
  if (metrics.trend === 'improving') {
    insights.push({
      type: 'success',
      title: 'Performance Improving',
      description: 'Success rate is improving',
      recommendation: 'Continue current optimizations',
      severity: 'low',
    });
  }
  
  // High error frequency
  if (metrics.commonErrors && metrics.commonErrors.length > 0) {
    const topError = metrics.commonErrors[0];
    if (topError.count > 5) {
      insights.push({
        type: 'warning',
        title: 'Recurring Error Pattern',
        description: `Error "${topError.error}" occurred ${topError.count} times`,
        recommendation: 'Investigate and fix the root cause of this recurring error',
        severity: 'high',
      });
    }
  }
  
  return insights;
}

export default router;
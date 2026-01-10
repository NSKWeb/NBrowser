import { PrismaClient } from '@prisma/client';
import { AnalyticsService, type AutomationMetrics, type ExecutionReport } from './analyticsService.js';
import { createCanvas } from 'canvas';
import PDFDocument from 'pdfkit';

export interface ReportConfig {
  type: 'execution' | 'summary' | 'trend' | 'comparison';
  format: 'pdf' | 'csv' | 'json';
  timeRange: {
    start: Date;
    end: Date;
  };
  filters?: {
    automationId?: string;
    profileId?: string;
    status?: string;
    tags?: string[];
  };
  metadata?: {
    title?: string;
    description?: string;
  };
}

export interface GeneratedReport {
  reportId: string;
  url: string;
  filename: string;
  filesize: number;
  generatedAt: Date;
}

export class ReportService {
  constructor(
    private prisma: PrismaClient,
    private analyticsService: AnalyticsService
  ) {}

  async generateReport(config: ReportConfig, userId: string): Promise<GeneratedReport> {
    let content: Buffer | string;
    let filename: string;
    
    switch (config.format) {
      case 'pdf':
        content = await this.generatePDFReport(config);
        filename = this.generateFilename('pdf', config.type, config.filters?.automationId);
        break;
      case 'csv':
        content = await this.generateCSVReport(config);
        filename = this.generateFilename('csv', config.type, config.filters?.automationId);
        break;
      case 'json':
        content = JSON.stringify(await this.generateJSONReport(config), null, 2);
        filename = this.generateFilename('json', config.type, config.filters?.automationId);
        break;
      default:
        throw new Error(`Unsupported format: ${config.format}`);
    }

    // Store report metadata in database
    const report = await this.prisma.report.create({
      data: {
        userId,
        type: config.type,
        format: config.format,
        title: config.metadata?.title || `${config.type} Report`,
        dateRange: {
          start: config.timeRange.start,
          end: config.timeRange.end,
        },
        filters: config.filters || {},
      },
    });

    // In a real implementation, you would:
    // 1. Upload content to cloud storage (S3, GCS, etc.)
    // 2. Get a public URL for downloaded files
    // 3. Store that URL in the report record
    
    const filesize = Buffer.isBuffer(content) ? content.length : Buffer.byteLength(content, 'utf8');

    return {
      reportId: report.id,
      url: `/api/reports/${report.id}/download`,
      filename,
      filesize,
      generatedAt: report.generatedAt,
    };
  }

  private generateFilename(format: string, type: string, automationId?: string): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const prefix = automationId ? `automation_${automationId.slice(0, 8)}` : 'all';
    return `report_${prefix}_${type}_${timestamp}.${format}`;
  }

  private async generatePDFReport(config: ReportConfig): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument();
        const chunks: Buffer[] = [];

        doc.on('data', (chunk) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);

        // Generate report content based on type
        switch (config.type) {
          case 'execution':
            this.generateExecutionPDF(doc, config);
            break;
          case 'summary':
            this.generateSummaryPDF(doc, config);
            break;
          case 'trend':
            this.generateTrendPDF(doc, config);
            break;
          case 'comparison':
            this.generateComparisonPDF(doc, config);
            break;
        }

        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  private async generateCSVReport(config: ReportConfig): Promise<string> {
    switch (config.type) {
      case 'execution':
        return this.generateExecutionCSV(config);
      case 'summary':
        return this.generateSummaryCSV(config);
      case 'trend':
        return this.generateTrendCSV(config);
      case 'comparison':
        return this.generateComparisonCSV(config);
      default:
        throw new Error(`Unsupported report type for CSV: ${config.type}`);
    }
  }

  private async generateJSONReport(config: ReportConfig): Promise<any> {
    switch (config.type) {
      case 'execution':
        return this.generateExecutionJSON(config);
      case 'summary':
        return this.generateSummaryJSON(config);
      case 'trend':
        return this.generateTrendJSON(config);
      case 'comparison':
        return this.generateComparisonJSON(config);
      default:
        throw new Error(`Unsupported report type for JSON: ${config.type}`);
    }
  }

  private async generateExecutionPDF(doc: PDFDocument, config: ReportConfig): Promise<void> {
    if (!config.filters?.automationId) {
      throw new Error('Automation ID required for execution report');
    }

    const runId = config.filters.runId; // Assuming runId is passed in filters
    if (!runId) {
      throw new Error('Run ID required for execution report');
    }

    const report = await this.analyticsService.getExecutionReport(runId);
    
    doc.fontSize(20).text('Execution Report', { align: 'center' });
    doc.moveDown();
    
    doc.fontSize(12).text(`Automation ID: ${report.automationId}`);
    doc.text(`Run ID: ${report.runId}`);
    doc.text(`Date: ${report.startTime.toDateString()}`);
    doc.moveDown();
    
    doc.fontSize(14).text('Summary', { underline: true });
    doc.text(`Status: ${report.status.toUpperCase()}`);
    doc.text(`Duration: ${(report.duration || 0) / 1000}s`);
    doc.text(`Success Count: ${report.successCount}`);
    doc.text(`Failure Count: ${report.failureCount}`);
    doc.moveDown();
    
    doc.fontSize(14).text('Actions', { underline: true });
    report.actions.forEach((action, index) => {
      doc.text(`${index + 1}. ${action.actionType}: ${action.status}`);
      if (action.error) {
        doc.text(`   Error: ${action.error}`);
      }
      if (action.duration) {
        doc.text(`   Duration: ${action.duration}ms`);
      }
    });
  }

  private async generateSummaryPDF(doc: PDFDocument, config: ReportConfig): Promise<void> {
    const automationId = config.filters?.automationId;
    
    doc.fontSize(20).text('Summary Report', { align: 'center' });
    doc.moveDown();
    
    if (automationId) {
      const metrics = await this.analyticsService.calculateMetrics(automationId);
      
      doc.fontSize(12).text(`Automation ID: ${automationId}`);
      doc.moveDown();
      
      doc.fontSize(14).text('Key Metrics', { underline: true });
      doc.text(`Total Runs: ${metrics.totalRuns}`);
      doc.text(`Success Rate: ${metrics.successRate.toFixed(2)}%`);
      doc.text(`Average Duration: ${(metrics.averageDuration / 1000).toFixed(2)}s`);
      doc.moveDown();
      
      doc.fontSize(14).text('Recent Performance', { underline: true });
      doc.text(`Last 7 Days Success Rate: ${metrics.last7DaysSuccessRate.toFixed(2)}%`);
      doc.text(`Last 30 Days Success Rate: ${metrics.last30DaysSuccessRate.toFixed(2)}%`);
      doc.text(`Trend: ${metrics.trend}`);
    } else {
      // Summary for all automations
      const automations = await this.prisma.automation.findMany();
      doc.fontSize(14).text('All Automations Summary', { underline: true });
      
      for (const auto of automations) {
        const metrics = await this.analyticsService.calculateMetrics(auto.id);
        doc.text(`${auto.name}: ${metrics.totalRuns} runs, ${metrics.successRate.toFixed(2)}% success`);
      }
    }
  }

  private async generateTrendPDF(doc: PDFDocument, config: ReportConfig): Promise<void> {
    const automationId = config.filters?.automationId;
    
    doc.fontSize(20).text('Trend Report', { align: 'center' });
    doc.moveDown();
    
    if (automationId) {
      const historicalMetrics = await this.analyticsService.getHistoricalMetrics(
        automationId,
        config.timeRange.start,
        config.timeRange.end
      );
      
      doc.fontSize(14).text(`Automation ID: ${automationId}`, { underline: true });
      doc.moveDown();
      
      doc.fontSize(12).text('Historical Performance');
      historicalMetrics.forEach((metric, index) => {
        doc.text(`${index + 1}. ${metric.timestamp.toDateString()}: ${metric.successRate.toFixed(2)}% success`);
      });
    }
  }

  private async generateComparisonPDF(doc: PDFDocument, config: ReportConfig): Promise<void> {
    doc.fontSize(20).text('Comparison Report', { align: 'center' });
    doc.moveDown();
    
    const automationIds = config.filters?.automationIds || [];
    
    if (automationIds.length > 0) {
      doc.fontSize(14).text('Automation Comparison', { underline: true });
      doc.moveDown();
      
      for (const automationId of automationIds) {
        const metrics = await this.analyticsService.calculateMetrics(automationId);
        const automation = await this.prisma.automation.findUnique({
          where: { id: automationId },
        });
        
        doc.fontSize(12).text(`${automation?.name || automationId}:`, { bold: true });
        doc.text(`  Total Runs: ${metrics.totalRuns}`);
        doc.text(`  Success Rate: ${metrics.successRate.toFixed(2)}%`);
        doc.text(`  Avg Duration: ${(metrics.averageDuration / 1000).toFixed(2)}s`);
        doc.moveDown();
      }
    }
  }

  private async generateExecutionCSV(config: ReportConfig): Promise<string> {
    if (!config.filters?.runId) {
      throw new Error('Run ID required for execution CSV');
    }

    const report = await this.analyticsService.getExecutionReport(config.filters.runId);
    
    const headers = ['Action ID', 'Type', 'Status', 'Duration (ms)', 'Error'];
    const rows = report.actions.map(action => [
      action.actionId,
      action.actionType,
      action.status,
      (action.duration || '').toString(),
      action.error || ''
    ]);
    
    return [headers, ...rows].map(row => row.map(field => `"${field}"`).join(',')).join('\n');
  }

  private async generateSummaryCSV(config: ReportConfig): Promise<string> {
    const headers = ['Automation ID', 'Total Runs', 'Success Rate (%)', 'Avg Duration (s)', 'Failed Runs'];
    const rows: string[][] = [];
    
    if (config.filters?.automationId) {
      const metrics = await this.analyticsService.calculateMetrics(config.filters.automationId);
      rows.push([
        config.filters.automationId,
        metrics.totalRuns.toString(),
        metrics.successRate.toFixed(2),
        (metrics.averageDuration / 1000).toFixed(2),
        metrics.failedRuns.toString()
      ]);
    } else {
      const automations = await this.prisma.automation.findMany();
      for (const auto of automations) {
        const metrics = await this.analyticsService.calculateMetrics(auto.id);
        rows.push([
          auto.id,
          metrics.totalRuns.toString(),
          metrics.successRate.toFixed(2),
          (metrics.averageDuration / 1000).toFixed(2),
          metrics.failedRuns.toString()
        ]);
      }
    }
    
    return [headers, ...rows].map(row => row.map(field => `"${field}"`).join(',')).join('\n');
  }

  private async generateTrendCSV(config: ReportConfig): Promise<string> {
    if (!config.filters?.automationId) {
      throw new Error('Automation ID required for trend CSV');
    }

    const metrics = await this.analyticsService.getHistoricalMetrics(
      config.filters.automationId,
      config.timeRange.start,
      config.timeRange.end
    );
    
    const headers = ['Date', 'Total Runs', 'Success Rate (%)', 'Avg Duration (ms)', 'Trend'];
    const rows = metrics.map(metric => [
      metric.timestamp.toISOString().split('T')[0],
      metric.totalRuns.toString(),
      metric.successRate.toFixed(2),
      metric.averageDuration.toString(),
      metric.trend || 'stable'
    ]);
    
    return [headers, ...rows].map(row => row.map(field => `"${field}"`).join(',')).join('\n');
  }

  private async generateComparisonCSV(config: ReportConfig): Promise<string> {
    const automationIds = config.filters?.automationIds || [];
    const rows = [];
    
    for (const automationId of automationIds) {
      const metrics = await this.analyticsService.calculateMetrics(automationId);
      const automation = await this.prisma.automation.findUnique({
        where: { id: automationId },
        select: { name: true }
      });
      
      rows.push({
        automationId,
        name: automation?.name || 'Unknown',
        totalRuns: metrics.totalRuns,
        successRate: metrics.successRate,
        averageDuration: metrics.averageDuration,
        failedRuns: metrics.failedRuns
      });
    }
    
    const headers = ['Automation ID', 'Name', 'Total Runs', 'Success Rate (%)', 'Avg Duration (s)', 'Failed Runs'];
    const dataRows = rows.map(row => [
      row.automationId,
      row.name,
      row.totalRuns.toString(),
      row.successRate.toFixed(2),
      (row.averageDuration / 1000).toFixed(2),
      row.failedRuns.toString()
    ]);
    
    return [headers, ...dataRows].map(row => row.map(field => `"${field}"`).join(',')).join('\n');
  }

  private async generateExecutionJSON(config: ReportConfig): Promise<any> {
    if (!config.filters?.runId) {
      throw new Error('Run ID required for execution JSON');
    }
    
    return this.analyticsService.getExecutionReport(config.filters.runId);
  }

  private async generateSummaryJSON(config: ReportConfig): Promise<any> {
    if (config.filters?.automationId) {
      return this.analyticsService.calculateMetrics(config.filters.automationId);
    }
    
    // Summary for all automations
    const automations = await this.prisma.automation.findMany();
    return Promise.all(
      automations.map(async (automation) => ({
        automationId: automation.id,
        name: automation.name,
        metrics: await this.analyticsService.calculateMetrics(automation.id),
      }))
    );
  }

  private async generateTrendJSON(config: ReportConfig): Promise<any> {
    if (!config.filters?.automationId) {
      throw new Error('Automation ID required for trend JSON');
    }

    return this.analyticsService.getHistoricalMetrics(
      config.filters.automationId,
      config.timeRange.start,
      config.timeRange.end
    );
  }

  private async generateComparisonJSON(config: ReportConfig): Promise<any> {
    const automationIds = config.filters?.automationIds || [];
    
    return Promise.all(
      automationIds.map(async (automationId) => {
        const automation = await this.prisma.automation.findUnique({
          where: { id: automationId },
          select: { name: true }
        });
        
        const metrics = await this.analyticsService.calculateMetrics(automationId);
        
        return {
          automationId,
          name: automation?.name || 'Unknown',
          metrics,
        };
      })
    );
  }

  async getReportHistory(userId: string, limit: number = 20, offset: number = 0): Promise<Array<
    GeneratedReport & { type: string; format: string; title: string }
  >> {
    const reports = await this.prisma.report.findMany({
      where: { userId },
      orderBy: { generatedAt: 'desc' },
      take: limit,
      skip: offset,
    });
    
    return reports.map(report => ({
      reportId: report.id,
      url: `/api/reports/${report.id}/download`,
      filename: `report_${report.type}_${report.id}.${report.format}`,
      filesize: report.filesize || 0,
      generatedAt: report.generatedAt,
      type: report.type,
      format: report.format,
      title: report.title,
    }));
  }

  async deleteReport(reportId: string): Promise<void> {
    await this.prisma.report.delete({
      where: { id: reportId },
    });
  }
}
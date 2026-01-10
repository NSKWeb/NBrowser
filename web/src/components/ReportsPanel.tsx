'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { 
  Download, 
  FileText, 
  Calendar, 
  Filter,
  Mail,
  Trash2,
  Clock,
  TrendingUp,
  BarChartIcon,
  FileSpreadsheet,
  FileJson
} from 'lucide-react';
import api from '@/lib/api';

interface Report {
  id: string;
  type: 'execution' | 'summary' | 'trend' | 'comparison';
  format: 'pdf' | 'csv' | 'json';
  title: string;
  generatedAt: string;
  filename: string;
  filesize?: number;
  downloadUrl?: string;
  filters?: any;
  dateRange?: {
    start: string;
    end: string;
  };
}

interface ScheduledReport {
  id: string;
  automationId: string;
  schedule: string; // Cron expression
  type: 'summary' | 'trend' | 'comparison';
  format: 'pdf' | 'csv';
  emailTo?: string[];
  saveToStorage: boolean;
  isActive: boolean;
  nextGeneration: string;
}

export default function ReportsPanel() {
  const [reports, setReports] = useState<Report[]>([]);
  const [scheduledReports, setScheduledReports] = useState<ScheduledReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    type: 'all' as 'all' | 'execution' | 'summary' | 'trend' | 'comparison',
    format: 'all' as 'all' | 'pdf' | 'csv' | 'json',
    dateRange: 'week' as 'today' | 'week' | 'month' | 'all',
  });

  useEffect(() => {
    loadReports();
    loadScheduledReports();
  }, []);

  const loadReports = async () => {
    try {
      setLoading(true);
      const response = await api.get('/reports', {
        params: {
          limit: 50,
          offset: 0,
        },
      });

      if (response.data.success) {
        setReports(response.data.data);
      }
    } catch (error) {
      console.error('Error loading reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadScheduledReports = async () => {
    try {
      const response = await api.get('/reports/scheduled');
      if (response.data.success) {
        setScheduledReports(response.data.data);
      }
    } catch (error) {
      console.error('Error loading scheduled reports:', error);
    }
  };

  const generateReport = async (type: string, format: string) => {
    try {
      setLoading(true);
      const response = await api.post('/reports/generate', {
        type,
        format,
        timeRange: {
          start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          end: new Date(),
        },
        metadata: {
          title: `${type.charAt(0).toUpperCase() + type.slice(1)} Report`,
        },
      });

      if (response.data.success) {
        // Download the report
        const { url, filename } = response.data.data;
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        loadReports(); // Reload reports list
      }
    } catch (error) {
      console.error('Error generating report:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteReport = async (reportId: string) => {
    try {
      const response = await api.delete(`/reports/${reportId}`);
      if (response.data.success) {
        loadReports();
      }
    } catch (error) {
      console.error('Error deleting report:', error);
    }
  };

  const emailReport = async (reportId: string, recipients: string[]) => {
    try {
      const response = await api.post(`/reports/${reportId}/email`, {
        recipients,
      });
      return response.data.success;
    } catch (error) {
      console.error('Error emailing report:', error);
      return false;
    }
  };

  const getFormatIcon = (format: string) => {
    switch (format) {
      case 'pdf':
        return <FileText className="w-4 h-4" />;
      case 'csv':
        return <FileSpreadsheet className="w-4 h-4" />;
      case 'json':
        return <FileJson className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'execution':
        return <BarChartIcon className="w-4 h-4" />;
      case 'trend':
        return <TrendingUp className="w-4 h-4" />;
      case 'comparison':
        return <BarChartIcon className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'N/A';
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  const formatSchedule = (cron: string) => {
    // Simple cron parser for common patterns
    if (cron === '0 0 * * *') return 'Daily';
    if (cron === '0 0 * * 1') return 'Weekly';
    if (cron === '0 0 1 * *') return 'Monthly';
    return cron;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Reports & Analytics</h1>
          <p className="text-indigo-200 mt-1">
            Generate and manage automation reports
          </p>
        </div>
        
        <Button onClick={() => setIsModalOpen(true)}>
          <FileText className="w-4 h-4 mr-2" />
          Generate Report
        </Button>
      </div>

      {/* Report Generation Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Generate Report"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-indigo-200 mb-2">
              Report Type
            </label>
            <Select
              className="w-full bg-slate-700 text-white border-slate-600"
              defaultValue="summary"
            >
              <option value="summary">Summary Report</option>
              <option value="trend">Trend Analysis</option>
              <option value="comparison">Comparison Report</option>
              <option value="execution">Execution Report</option>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-indigo-200 mb-2">
              Format
            </label>
            <Select
              className="w-full bg-slate-700 text-white border-slate-600"
              defaultValue="pdf"
            >
              <option value="pdf">PDF Document</option>
              <option value="csv">CSV Spreadsheet</option>
              <option value="json">JSON Data</option>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-indigo-200 mb-2">
              Date Range
            </label>
            <Select
              className="w-full bg-slate-700 text-white border-slate-600"
              defaultValue="week"
            >
              <option value="today">Today</option>
              <option value="week">Last Week</option>
              <option value="month">Last Month</option>
              <option value="all">All Time</option>
            </Select>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                // This would use the actual form values in a real implementation
                generateReport('summary', 'pdf');
                setIsModalOpen(false);
              }}
            >
              Generate Report
            </Button>
          </div>
        </div>
      </Modal>

      {/* Filters */}
      <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-indigo-300" />
              <span className="text-sm font-medium text-indigo-200">Filter by:</span>
            </div>

            <Select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
              className="bg-slate-700 text-white border-slate-600"
            >
              <option value="all">All Types</option>
              <option value="summary">Summary</option>
              <option value="trend">Trend</option>
              <option value="comparison">Comparison</option>
              <option value="execution">Execution</option>
            </Select>

            <Select
              value={filters.format}
              onChange={(e) => setFilters({ ...filters, format: e.target.value })}
              className="bg-slate-700 text-white border-slate-600"
            >
              <option value="all">All Formats</option>
              <option value="pdf">PDF</option>
              <option value="csv">CSV</option>
              <option value="json">JSON</option>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Reports List */}
      <div className="grid grid-cols-1 gap-4">
        {reports
          .filter((report) => {
            if (filters.type !== 'all' && report.type !== filters.type) return false;
            if (filters.format !== 'all' && report.format !== filters.format) return false;
            return true;
          })
          .map((report) => (
            <Card
              key={report.id}
              className="bg-slate-800/50 backdrop-blur-sm border-slate-700 hover:border-cyan-400 transition-colors"
            >
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-start gap-4">
                    <div className="mt-1">
                      {getTypeIcon(report.type)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-white flex items-center gap-2">
                        {report.title}
                        <Badge
                          variant="secondary"
                          className="text-xs uppercase"
                        >
                          {report.format}
                        </Badge>
                      </h3>
                      <div className="flex flex-wrap gap-4 mt-2 text-sm text-indigo-200">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(report.generatedAt).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <FileText className="w-3 h-3" />
                          {formatFileSize(report.filesize)}
                        </span>
                        <span className="capitalize">
                          Type: {report.type}
                        </span>
                      </div>
                      {report.filters && Object.keys(report.filters).length > 0 && (
                        <div className="mt-2 text-xs text-indigo-300">
                          Filters: {JSON.stringify(report.filters, null, 2)}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = `/api/reports/${report.id}/download`;
                        link.download = report.filename;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        const email = prompt('Enter email address:');
                        if (email) {
                          emailReport(report.id, [email]);
                        }
                      }}
                    >
                      <Mail className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => {
                        if (confirm('Are you sure you want to delete this report?')) {
                          deleteReport(report.id);
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

        {reports.length === 0 && !loading && (
          <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
            <CardContent className="p-12 text-center">
              <FileText className="w-12 h-12 text-indigo-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">
                No Reports Found
              </h3>
              <p className="text-indigo-200 mb-4">
                Generate your first report to see it here
              </p>
              <Button onClick={() => setIsModalOpen(true)}>
                Generate Report
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Loading State */}
      {loading && (
        <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
          <CardContent className="p-12 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400 mx-auto"></div>
            <p className="text-indigo-200 mt-4">Loading reports...</p>
          </CardContent>
        </Card>
      )}

      {/* Scheduled Reports Section */}
      {scheduledReports.length > 0 && (
        <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Clock className="w-5 h-5 text-cyan-400" />
              Scheduled Reports
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {scheduledReports.map((schedule) => (
                <Card
                  key={schedule.id}
                  className="bg-slate-700/50 border-slate-600"
                >
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <h4 className="font-semibold text-white">
                          {schedule.type.charAt(0).toUpperCase() + schedule.type.slice(1)} Report
                        </h4>
                        <div className="flex flex-wrap gap-3 mt-1 text-sm text-indigo-200">
                          <span>Schedule: {formatSchedule(schedule.schedule)}</span>
                          <span>Format: {schedule.format.toUpperCase()}</span>
                          <span>Next: {new Date(schedule.nextGeneration).toLocaleString()}</span>
                          {schedule.emailTo && schedule.emailTo.length > 0 && (
                            <span>Email: {schedule.emailTo.join(', ')}</span>
                          )}
                        </div>
                      </div>
                      <Badge
                        variant={schedule.isActive ? 'success' : 'secondary'}
                      >
                        {schedule.isActive ? 'Active' : 'Paused'}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
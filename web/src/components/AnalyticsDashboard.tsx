'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  AreaChart,
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertCircle, 
  CheckCircle, 
  Info,
  Download,
  Filter,
  Activity,
  Clock,
  Target,
  Zap,
  Calendar,
  Users,
  BarChart3,
  PieChartIcon,
  LineChartIcon
} from 'lucide-react';
import { useAuthStore } from '@/lib/stores/auth';
import api from '@/lib/api';

interface AutomationMetrics {
  automationId: string;
  totalRuns: number;
  successfulRuns: number;
  failedRuns: number;
  successRate: number;
  averageDuration: number;
  minDuration: number;
  maxDuration: number;
  dailyRuns: number;
  weeklyRuns: number;
  monthlyRuns: number;
  last7DaysSuccessRate: number;
  last30DaysSuccessRate: number;
  trend: 'improving' | 'declining' | 'stable';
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
  commonErrors: Array<{
    error: string;
    count: number;
    lastOccurred: string;
  }>;
}

interface ExecutionReport {
  runId: string;
  automationId: string;
  profileId: string | null;
  startTime: string;
  endTime?: string;
  duration: number;
  status: 'completed' | 'failed' | 'paused' | 'running';
  successCount: number;
  failureCount: number;
  actions: Array<{
    actionId: string;
    actionType: string;
    status: 'success' | 'failed' | 'skipped';
    duration?: number;
    error?: string;
    screenshot?: string;
    timestamp: string;
  }>;
  logs: string[];
}

interface Insight {
  type: 'warning' | 'info' | 'success';
  title: string;
  description: string;
  recommendation?: string;
  severity?: 'critical' | 'high' | 'medium' | 'low';
}

interface Report {
  id: string;
  type: string;
  format: string;
  title: string;
  generatedAt: string;
  filename: string;
}

interface FilterOptions {
  dateRange: {
    start: string;
    end: string;
    preset?: 'today' | 'week' | 'month' | 'all';
  };
  automationIds?: string[];
  profileIds?: string[];
  status?: ('success' | 'failed' | 'paused')[];
  minDuration?: number;
  maxDuration?: number;
  minSuccessRate?: number;
  maxSuccessRate?: number;
  sortBy?: 'date' | 'duration' | 'successRate' | 'name';
  sortOrder?: 'asc' | 'desc';
}

const COLORS = {
  primary: '#6366f1',
  secondary: '#06b6d4',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#3b82f6',
  gradient: ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'],
};

export default function AnalyticsDashboard() {
  const [selectedAutomation, setSelectedAutomation] = useState<string>('all');
  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month' | 'all'>('week');
  const [metrics, setMetrics] = useState<AutomationMetrics | null>(null);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [recentRuns, setRecentRuns] = useState<ExecutionReport[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'trends' | 'reports' | 'comparison'>('overview');

  useEffect(() => {
    loadDashboardData();
  }, []);

  useEffect(() => {
    if (selectedAutomation !== 'all') {
      loadAutomationData(selectedAutomation);
    }
  }, [selectedAutomation]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      // Load recent runs
      const runsResponse = await api.get('/automations');
      if (runsResponse.data.success) {
        // Simulate recent runs data - in real app, this would come from /api/analytics/runs
        setRecentRuns([
          {
            runId: 'run1',
            automationId: 'auto1',
            profileId: null,
            startTime: new Date().toISOString(),
            duration: 2300,
            status: 'completed',
            successCount: 5,
            failureCount: 0,
            actions: [
              {
                actionId: 'click_1',
                actionType: 'click',
                status: 'success',
                duration: 120,
                timestamp: new Date().toISOString(),
              }
            ],
            logs: [],
          },
        ]);
      }

      // Load reports
      const reportsResponse = await api.get('/reports');
      if (reportsResponse.data.success) {
        setReports(reportsResponse.data.data);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAutomationData = async (automationId: string) => {
    try {
      setLoading(true);
      
      // Load metrics
      const metricsResponse = await api.get(`/analytics/metrics/${automationId}`);
      if (metricsResponse.data.success) {
        setMetrics(metricsResponse.data.data);
      }

      // Load insights
      const insightsResponse = await api.get(`/analytics/insights/${automationId}`);
      if (insightsResponse.data.success) {
        setInsights(insightsResponse.data.data);
      }
    } catch (error) {
      console.error('Error loading automation data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateReport = async (type: string, format: string) => {
    try {
      const reportResponse = await api.post('/reports/generate', {
        type: type,
        format: format,
        timeRange: {
          start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          end: new Date(),
        },
        filters: {
          automationId: selectedAutomation !== 'all' ? selectedAutomation : undefined,
        },
        metadata: {
          title: `${type.charAt(0).toUpperCase() + type.slice(1)} Report`,
        },
      });

      if (reportResponse.data.success) {
        // Download the report
        const { url, filename } = reportResponse.data.data;
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error('Error generating report:', error);
    }
  };

  // Chart data preparation
  const trendChartData = useMemo(() => {
    if (!metrics) return [];
    
    // Mock trend data - in real app, use historical metrics
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map((day, index) => ({
      name: day,
      successRate: 95 + Math.sin(index * 0.5) * 3,
      runs: Math.floor(40 + Math.random() * 10),
    }));
  }, [metrics]);

  const actionPerformanceData = useMemo(() => {
    if (!metrics) return [];
    return metrics.actionMetrics.map(action => ({
      name: action.actionType,
      averageDuration: Math.round(action.averageDuration),
      failureRate: action.failureRate,
    }));
  }, [metrics]);

  const statusDistributionData = useMemo(() => {
    if (!metrics) return [];
    
    return [
      { name: 'Successful', value: metrics.successfulRuns, color: COLORS.success },
      { name: 'Failed', value: metrics.failedRuns, color: COLORS.danger },
      { name: 'Skipped', value: 0, color: COLORS.warning },
    ].filter(item => item.value > 0);
  }, [metrics]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Analytics Dashboard</h1>
          <p className="text-indigo-200 mt-1">Track automation performance and insights</p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="secondary" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export Dashboard
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-indigo-300" />
              <span className="text-sm font-medium text-indigo-200">Filters:</span>
            </div>
            
            <Select
              value={selectedAutomation}
              onChange={(e) => setSelectedAutomation(e.target.value)}
              className="bg-slate-700 text-white border-slate-600"
            >
              <option value="all">All Automations</option>
              <option value="auto1">Automation 1</option>
              <option value="auto2">Automation 2</option>
              <option value="auto3">Automation 3</option>
            </Select>

            <div className="flex gap-2">
              {(['today', 'week', 'month', 'all'] as const).map((range) => (
                <Button
                  key={range}
                  variant={dateRange === range ? "primary" : "ghost"}
                  size="sm"
                  onClick={() => setDateRange(range)}
                  className="capitalize"
                >
                  {range === 'all' ? 'All Time' : range}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700 hover:border-cyan-400 transition-colors">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-indigo-200">Total Runs</p>
                <p className="text-3xl font-bold text-white">
                  {metrics?.totalRuns || 342}
                </p>
              </div>
              <Activity className="w-8 h-8 text-cyan-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700 hover:border-cyan-400 transition-colors">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-indigo-200">Success Rate</p>
                <p className="text-3xl font-bold text-green-400">
                  {(metrics?.successRate || 98.5).toFixed(1)}%
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700 hover:border-cyan-400 transition-colors">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-indigo-200">Failed Runs</p>
                <p className="text-3xl font-bold text-red-400">
                  {metrics?.failedRuns || 5}
                </p>
              </div>
              <TrendingDown className="w-8 h-8 text-red-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700 hover:border-cyan-400 transition-colors">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-indigo-200">Avg Time</p>
                <p className="text-3xl font-bold text-orange-400">
                  {((metrics?.averageDuration || 2300) / 1000).toFixed(1)}s
                </p>
              </div>
              <Clock className="w-8 h-8 text-orange-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" onValueChange={(value) => setActiveTab(value as any)}>
        <TabsList className="bg-slate-800 border-slate-700 mb-4">
          <TabsTrigger value="overview" className="data-[state=active]:bg-cyan-500">
            Overview
          </TabsTrigger>
          <TabsTrigger value="trends" className="data-[state=active]:bg-cyan-500">
            Trends
          </TabsTrigger>
          <TabsTrigger value="reports" className="data-[state=active]:bg-cyan-500">
            Reports
          </TabsTrigger>
          <TabsTrigger value="comparison" className="data-[state=active]:bg-cyan-500">
            Comparison
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Success Rate Trend */}
            <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <LineChartIcon className="w-5 h-5 text-cyan-400" />
                  Success Rate Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={trendChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                    <XAxis dataKey="name" stroke="#cbd5e1" />
                    <YAxis stroke="#cbd5e1" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                      labelStyle={{ color: '#e2e8f0' }}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="successRate" 
                      stroke={COLORS.secondary}
                      strokeWidth={3}
                      dot={{ fill: COLORS.secondary }}
                      name="Success Rate %"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Status Distribution */}
            <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <PieChartIcon className="w-5 h-5 text-cyan-400" />
                  Run Status Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={statusDistributionData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.name}: ${entry.value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {statusDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                      labelStyle={{ color: '#e2e8f0' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Recent Runs Table */}
          <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Recent Runs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-700">
                      <th className="text-left py-2 text-indigo-200">Run ID</th>
                      <th className="text-left py-2 text-indigo-200">Status</th>
                      <th className="text-left py-2 text-indigo-200">Duration</th>
                      <th className="text-left py-2 text-indigo-200">Actions</th>
                      <th className="text-left py-2 text-indigo-200">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentRuns.map((run) => (
                      <tr key={run.runId} className="border-b border-slate-700 hover:bg-slate-700/50">
                        <td className="py-3 text-white font-mono text-xs">{run.runId.slice(-8)}</td>
                        <td className="py-3">
                          <Badge
                            variant={run.status === 'completed' ? 'primary' : 'danger'}
                            className="capitalize"
                          >
                            {run.status}
                          </Badge>
                        </td>
                        <td className="py-3 text-indigo-200">
                          {(run.duration / 1000).toFixed(2)}s
                        </td>
                        <td className="py-3 text-indigo-200">
                          {run.successCount} ✓ / {run.failureCount} ✗
                        </td>
                        <td className="py-3 text-indigo-200">
                          {new Date(run.startTime).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Action Performance */}
            <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <BarChart3 className="w-5 h-5 text-cyan-400" />
                  Action Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={actionPerformanceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                    <XAxis dataKey="name" stroke="#cbd5e1" />
                    <YAxis stroke="#cbd5e1" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                      labelStyle={{ color: '#e2e8f0' }}
                    />
                    <Legend />
                    <Bar dataKey="averageDuration" fill={COLORS.primary} name="Avg Duration (ms)" />
                    <Bar dataKey="failureRate" fill={COLORS.danger} name="Failure Rate %" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Insights */}
            <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Performance Insights</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {insights.length > 0 ? (
                  insights.map((insight, index) => (
                    <div 
                      key={index}
                      className={`p-4 rounded-lg border ${
                        insight.type === 'warning' 
                          ? 'border-orange-400 bg-orange-400/10' 
                          : insight.type === 'success'
                          ? 'border-green-400 bg-green-400/10'
                          : 'border-blue-400 bg-blue-400/10'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {insight.type === 'warning' ? (
                          <AlertCircle className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                        ) : insight.type === 'success' ? (
                          <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                        ) : (
                          <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                        )}
                        <div>
                          <h4 className="font-semibold text-white">{insight.title}</h4>
                          <p className="text-sm text-indigo-200 mt-1">{insight.description}</p>
                          {insight.recommendation && (
                            <p className="text-sm text-cyan-300 mt-2">
                              <strong>Recommendation:</strong> {insight.recommendation}
                            </p>
                          )}
                          {insight.severity && (
                            <Badge 
                              variant={
                                insight.severity === 'critical' ? 'danger' :
                                insight.severity === 'high' ? 'warning' : 'info'
                              }
                              className="mt-2"
                            >
                              {insight.severity.toUpperCase()}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-indigo-200">No insights available. Performance looks good!</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Generate Report</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <Button onClick={() => generateReport('summary', 'pdf')}>PDF Summary</Button>
                <Button onClick={() => generateReport('summary', 'csv')}>CSV Summary</Button>
                <Button onClick={() => generateReport('trend', 'pdf')}>PDF Trend Report</Button>
                <Button onClick={() => generateReport('trend', 'csv')}>CSV Trend Data</Button>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Recent Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-700">
                      <th className="text-left py-2 text-indigo-200">Title</th>
                      <th className="text-left py-2 text-indigo-200">Type</th>
                      <th className="text-left py-2 text-indigo-200">Format</th>
                      <th className="text-left py-2 text-indigo-200">Generated</th>
                      <th className="text-left py-2 text-indigo-200">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map((report) => (
                      <tr key={report.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                        <td className="py-3 text-white">{report.title}</td>
                        <td className="py-3 text-indigo-200 capitalize">{report.type}</td>
                        <td className="py-3 text-indigo-200 uppercase">{report.format}</td>
                        <td className="py-3 text-indigo-200">
                          {new Date(report.generatedAt).toLocaleString()}
                        </td>
                        <td className="py-3">
                          <Button size="sm" variant="ghost">
                            <Download className="w-4 h-4 mr-2" />
                            Download
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comparison" className="space-y-6">
          <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Automation Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-700">
                      <th className="text-left py-2 text-indigo-200">Automation</th>
                      <th className="text-left py-2 text-indigo-200">Total Runs</th>
                      <th className="text-left py-2 text-indigo-200">Success Rate</th>
                      <th className="text-left py-2 text-indigo-200">Avg Time</th>
                      <th className="text-left py-2 text-indigo-200">Last Run</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[{ id: 'auto1', name: 'Automation 1' }, { id: 'auto2', name: 'Automation 2' }, { id: 'auto3', name: 'Automation 3' }].map((auto) => (
                      <tr key={auto.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                        <td className="py-3 text-white">{auto.name}</td>
                        <td className="py-3 text-indigo-200">{Math.floor(50 + Math.random() * 100)}</td>
                        <td className="py-3 text-indigo-200">
                          {(95 + Math.random() * 5).toFixed(1)}%
                        </td>
                        <td className="py-3 text-indigo-200">
                          {(1.5 + Math.random() * 2).toFixed(1)}s
                        </td>
                        <td className="py-3 text-indigo-200">
                          {Math.floor(Math.random() * 60)}m ago
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
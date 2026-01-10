import AnalyticsDashboard from '@/components/AnalyticsDashboard';
import { Sidebar } from '@/components/Sidebar';
import { SidebarProvider } from '@/components/ui/sidebar';

export default function AnalyticsPage() {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900">
        <Sidebar />
        <main className="flex-1 p-6 overflow-auto">
          <AnalyticsDashboard />
        </main>
      </div>
    </SidebarProvider>
  );
}
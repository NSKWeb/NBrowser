'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ScriptEditor } from '@/components/ScriptEditor';
import { automationAPI, type AutomationRun } from '@/lib/automation-api';

export default function AutomationDetailsPage() {
  const params = useParams<{ id: string }>();
  const automationId = params.id;

  const [isLoading, setIsLoading] = useState(true);
  const [runs, setRuns] = useState<AutomationRun[]>([]);

  const loadRuns = async () => {
    setIsLoading(true);
    try {
      const res = await automationAPI.listRuns(automationId);
      setRuns(res.runs);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadRuns();
  }, [automationId]);

  const run = async () => {
    await automationAPI.runAutomation(automationId, { screenshot: true, video: false });
    await loadRuns();
  };

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Automation</h1>
          <p className="text-dark-400">Edit steps and inspect execution history.</p>
        </div>
        <Button variant="primary" onClick={run}>
          Run
        </Button>
      </div>

      <ScriptEditor automationId={automationId} />

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Run History</h2>
          <Button variant="secondary" size="sm" onClick={loadRuns}>
            Refresh
          </Button>
        </div>

        {isLoading ? (
          <div className="py-8 text-center text-dark-400">Loading runs…</div>
        ) : runs.length === 0 ? (
          <div className="py-8 text-center text-dark-400">No runs yet</div>
        ) : (
          <div className="space-y-2">
            {runs.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-3 p-3 rounded-lg bg-dark-800/40 border border-dark-800"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge variant={r.status === 'completed' ? 'success' : r.status === 'failed' ? 'danger' : 'info'}>
                      {r.status}
                    </Badge>
                    <span className="text-sm text-dark-400 truncate">{new Date(r.startTime).toLocaleString()}</span>
                  </div>
                  <div className="text-sm text-dark-300 mt-1">
                    {r.duration ? `${Math.round(r.duration / 1000)}s` : '—'} • {r.successCount} ok • {r.failureCount} failed
                  </div>
                </div>
                <Link href={`/dashboard/automations/${automationId}/runs/${r.id}`}>
                  <Button variant="ghost" size="sm">View</Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { automationAPI, type AutomationRunAction, type AutomationRun } from '@/lib/automation-api';

export function PlaybackViewer({ automationId, runId }: { automationId: string; runId: string }) {
  const [isLoading, setIsLoading] = useState(true);
  const [run, setRun] = useState<(AutomationRun & { actions: AutomationRunAction[] }) | null>(null);

  const load = async () => {
    setIsLoading(true);
    try {
      const res = await automationAPI.getRun(automationId, runId);
      setRun(res.run);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [automationId, runId]);

  const variant = (status: string) => {
    if (status === 'success' || status === 'completed') return 'success';
    if (status === 'failed') return 'danger';
    if (status === 'skipped') return 'warning';
    if (status === 'running') return 'info';
    return 'primary';
  };

  if (isLoading) {
    return (
      <Card>
        <div className="py-12 text-center text-dark-400">Loading run…</div>
      </Card>
    );
  }

  if (!run) {
    return (
      <Card>
        <div className="py-12 text-center text-dark-400">Run not found</div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Playback</h2>
          <div className="mt-2 flex items-center gap-2">
            <Badge variant={variant(run.status) as any}>{run.status}</Badge>
            <span className="text-sm text-dark-400">
              {run.duration ? `${Math.round(run.duration / 1000)}s` : '—'} • {run.successCount} ok • {run.failureCount} failed
            </span>
          </div>
        </div>

        <Button variant="secondary" size="sm" onClick={load}>
          Refresh
        </Button>
      </div>

      {run.videoUrl ? (
        <Card>
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold">Video</h3>
              <p className="text-sm text-dark-400 break-all">{run.videoUrl}</p>
            </div>
          </div>
        </Card>
      ) : null}

      <Card>
        <h3 className="font-semibold mb-3">Actions</h3>
        <div className="space-y-4">
          {run.actions.length === 0 ? (
            <div className="text-dark-400">No action results yet</div>
          ) : (
            run.actions.map((a, idx) => (
              <div key={a.id} className="border border-dark-800 rounded-lg p-4 bg-dark-900/30">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-dark-400">{idx + 1}.</span>
                      <Badge variant={variant(a.status) as any}>{a.status}</Badge>
                      <span className="text-sm font-medium truncate">{a.actionId}</span>
                    </div>
                    {a.error ? <p className="text-sm text-red-400 mt-2">{a.error}</p> : null}
                    <p className="text-xs text-dark-500 mt-2">{a.duration ? `${a.duration}ms` : '—'}</p>
                  </div>
                </div>

                {a.screenshot ? (
                  <div className="mt-4">
                    <img
                      className="w-full rounded-md border border-dark-800"
                      src={`data:image/png;base64,${a.screenshot}`}
                      alt="Step screenshot"
                    />
                  </div>
                ) : null}
              </div>
            ))
          )}
        </div>
      </Card>

      <Card>
        <h3 className="font-semibold mb-3">Logs</h3>
        <div className="space-y-1 text-sm text-dark-300 font-mono whitespace-pre-wrap">
          {(run.logs || []).length === 0 ? 'No logs yet' : run.logs.join('\n')}
        </div>
      </Card>
    </div>
  );
}

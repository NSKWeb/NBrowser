'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Play, Copy, RefreshCw } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { automationAPI, type AutomationSummary } from '@/lib/automation-api';

export function AutomationDashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [automations, setAutomations] = useState<AutomationSummary[]>([]);

  const load = async () => {
    setIsLoading(true);
    try {
      const res = await automationAPI.listAutomations();
      setAutomations(res.automations);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const totalRuns = useMemo(() => automations.reduce((sum, a) => sum + (a.runCount || 0), 0), [automations]);

  const successRate = useMemo(() => {
    const success = automations.reduce((sum, a) => sum + (a.successCount || 0), 0);
    const fail = automations.reduce((sum, a) => sum + (a.failureCount || 0), 0);
    const total = success + fail;
    if (!total) return 0;
    return Math.round((success / total) * 100);
  }, [automations]);

  const run = async (id: string) => {
    await automationAPI.runAutomation(id, { screenshot: true, video: false });
    await load();
  };

  const duplicate = async (id: string) => {
    await automationAPI.duplicateAutomation(id);
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Automations</h1>
          <p className="text-dark-400">Manage recording, scripts and run history.</p>
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={load}>
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <div className="text-sm text-dark-400">Total automations</div>
          <div className="mt-1 text-3xl font-bold">{automations.length}</div>
        </Card>
        <Card>
          <div className="text-sm text-dark-400">Total runs</div>
          <div className="mt-1 text-3xl font-bold">{totalRuns}</div>
        </Card>
        <Card>
          <div className="text-sm text-dark-400">Success rate</div>
          <div className="mt-1 text-3xl font-bold">{successRate}%</div>
        </Card>
      </div>

      {isLoading ? (
        <Card>
          <div className="py-12 text-center text-dark-400">Loading automations…</div>
        </Card>
      ) : automations.length === 0 ? (
        <Card>
          <div className="py-12 text-center text-dark-400">No automations yet</div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {automations.map((a) => (
            <Card key={a.id} hover>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold truncate">{a.name}</h3>
                    <Badge variant={a.isActive ? 'success' : 'warning'}>{a.isActive ? 'active' : 'paused'}</Badge>
                  </div>
                  <p className="text-sm text-dark-400 mt-1 line-clamp-2">{a.description || '—'}</p>
                  <div className="mt-3 text-sm text-dark-300 space-y-1">
                    <div>
                      <span className="text-dark-400">Profile:</span> {a.profile?.name || '—'}
                    </div>
                    <div className="flex gap-4 flex-wrap">
                      <span>
                        <span className="text-dark-400">Runs:</span> {a.runCount}
                      </span>
                      <span>
                        <span className="text-dark-400">Success:</span> {a.successCount}
                      </span>
                      <span>
                        <span className="text-dark-400">Fail:</span> {a.failureCount}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 shrink-0">
                  <Button variant="primary" size="sm" onClick={() => run(a.id)}>
                    <Play className="w-4 h-4" />
                    Run
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => duplicate(a.id)}>
                    <Copy className="w-4 h-4" />
                    Duplicate
                  </Button>
                  <Link href={`/dashboard/automations/${a.id}`}>
                    <Button variant="ghost" size="sm">Open</Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

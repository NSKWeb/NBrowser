'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { automationAPI } from '@/lib/automation-api';

type ActionRow = {
  id: string;
  type: string;
  order: number;
  target?: any;
  value?: string | null;
  url?: string | null;
  waitTime?: number | null;
  scrollX?: number | null;
  scrollY?: number | null;
};

export function ScriptEditor({ automationId }: { automationId: string }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [actions, setActions] = useState<ActionRow[]>([]);
  const [newActionType, setNewActionType] = useState('click');

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await automationAPI.getActions(automationId);
      const list = (res.actions as any[]).map((a: any, idx: number) => ({
        ...a,
        order: typeof a.order === 'number' ? a.order : idx + 1,
      }));
      list.sort((a, b) => a.order - b.order);
      setActions(list);
    } finally {
      setIsLoading(false);
    }
  }, [automationId]);

  useEffect(() => {
    void load();
  }, [load]);

  const reorder = (fromIdx: number, toIdx: number) => {
    setActions((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next.map((a, idx) => ({ ...a, order: idx + 1 }));
    });
  };

  const updateLocal = (id: string, patch: Partial<ActionRow>) => {
    setActions((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  };

  const saveAll = async () => {
    setIsSaving(true);
    try {
      for (const action of actions) {
        await automationAPI.updateAction(automationId, action.id, {
          type: action.type as any,
          order: action.order,
          target: action.target,
          value: action.value ?? undefined,
          url: action.url ?? undefined,
          waitTime: action.waitTime ?? undefined,
          scrollX: action.scrollX ?? undefined,
          scrollY: action.scrollY ?? undefined,
        } as any);
      }
      await load();
    } finally {
      setIsSaving(false);
    }
  };

  const addAction = async () => {
    setIsSaving(true);
    try {
      await automationAPI.createAction(automationId, {
        type: newActionType,
      });
      await load();
    } finally {
      setIsSaving(false);
    }
  };

  const deleteAction = async (actionId: string) => {
    setIsSaving(true);
    try {
      await automationAPI.deleteAction(automationId, actionId);
      await load();
    } finally {
      setIsSaving(false);
    }
  };

  const badgeVariant = (type: string) => {
    if (type === 'click') return 'primary';
    if (type === 'type') return 'info';
    if (type === 'navigate') return 'info';
    if (type === 'wait') return 'warning';
    if (type === 'screenshot') return 'success';
    if (type === 'scroll') return 'warning';
    return 'primary';
  };

  const helpText = useMemo(() => {
    if (actions.length === 0) return 'No actions yet. Record or add actions to get started.';
    return `${actions.length} actions`;
  }, [actions.length]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Script Editor</h2>
          <p className="text-sm text-dark-400">{helpText}</p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={newActionType}
            onChange={(e) => setNewActionType(e.target.value)}
            className="h-9 rounded-md bg-dark-800 border border-dark-700 text-sm px-2"
          >
            {['click', 'type', 'navigate', 'wait', 'scroll', 'submit', 'select', 'hover', 'screenshot'].map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <Button variant="secondary" size="sm" onClick={addAction} disabled={isSaving}>
            <Plus className="w-4 h-4" />
            Add
          </Button>
          <Button variant="primary" size="sm" onClick={saveAll} disabled={isSaving || isLoading}>
            <Save className="w-4 h-4" />
            Save
          </Button>
        </div>
      </div>

      {isLoading ? (
        <Card>
          <div className="py-12 text-center text-dark-400">Loading actions…</div>
        </Card>
      ) : actions.length === 0 ? (
        <Card>
          <div className="py-12 text-center text-dark-400">No actions</div>
        </Card>
      ) : (
        <div className="space-y-3">
          {actions.map((action, idx) => (
            <Card key={action.id}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-dark-400">{idx + 1}.</span>
                    <Badge variant={badgeVariant(action.type) as any}>{action.type}</Badge>
                    <span className="text-sm font-medium truncate">{action.target?.selector ?? action.url ?? action.value ?? ''}</span>
                  </div>

                  <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input
                      label="Selector"
                      value={action.target?.selector ?? ''}
                      onChange={(e) =>
                        updateLocal(action.id, {
                          target: { ...(action.target ?? {}), selector: e.target.value },
                        })
                      }
                    />
                    <Input
                      label="XPath"
                      value={action.target?.xpath ?? ''}
                      onChange={(e) =>
                        updateLocal(action.id, {
                          target: { ...(action.target ?? {}), xpath: e.target.value },
                        })
                      }
                    />
                    <Input
                      label="URL"
                      value={action.url ?? ''}
                      onChange={(e) => updateLocal(action.id, { url: e.target.value })}
                      placeholder="https://example.com"
                    />
                    <Input
                      label="Value"
                      value={action.value ?? ''}
                      onChange={(e) => updateLocal(action.id, { value: e.target.value })}
                    />
                    <Input
                      label="Wait (ms)"
                      type="number"
                      value={action.waitTime ?? ''}
                      onChange={(e) => updateLocal(action.id, { waitTime: e.target.value === '' ? null : Number(e.target.value) })}
                    />
                    <div className="flex gap-2">
                      <Input
                        label="Scroll X"
                        type="number"
                        value={action.scrollX ?? ''}
                        onChange={(e) => updateLocal(action.id, { scrollX: e.target.value === '' ? null : Number(e.target.value) })}
                      />
                      <Input
                        label="Scroll Y"
                        type="number"
                        value={action.scrollY ?? ''}
                        onChange={(e) => updateLocal(action.id, { scrollY: e.target.value === '' ? null : Number(e.target.value) })}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={idx === 0}
                    onClick={() => reorder(idx, Math.max(0, idx - 1))}
                  >
                    <ArrowUp className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={idx === actions.length - 1}
                    onClick={() => reorder(idx, Math.min(actions.length - 1, idx + 1))}
                  >
                    <ArrowDown className="w-4 h-4" />
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => deleteAction(action.id)} disabled={isSaving}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

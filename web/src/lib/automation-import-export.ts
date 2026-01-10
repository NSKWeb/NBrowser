import { z } from 'zod';
import type { RecordedAction, RecordedScript } from './automation-types';

const uuidv4 = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return (crypto as any).randomUUID() as string;
  }
  return `nika_${Date.now()}_${Math.random().toString(16).slice(2)}`;
};

const recordedActionSchema: z.ZodType<RecordedAction> = z.object({
  id: z.string(),
  type: z.enum(['click', 'type', 'navigate', 'wait', 'scroll', 'submit', 'select', 'hover', 'screenshot']),
  timestamp: z.number(),
  duration: z.number().optional(),
  target: z
    .object({
      selector: z.string(),
      text: z.string().optional(),
      xpath: z.string().optional(),
      coordinates: z.object({ x: z.number(), y: z.number() }).optional(),
    })
    .optional(),
  value: z.string().optional(),
  url: z.string().optional(),
  waitTime: z.number().optional(),
  scrollX: z.number().optional(),
  scrollY: z.number().optional(),
  screenshot: z.string().optional(),
  error: z.string().optional(),
});

const exportSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  profileId: z.string().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
  actions: z.array(recordedActionSchema),
});

export function exportAutomation(automation: Pick<RecordedScript, 'name' | 'description' | 'profileId' | 'actions'>) {
  return JSON.stringify(
    {
      name: automation.name,
      description: automation.description,
      profileId: automation.profileId,
      exportedAt: new Date().toISOString(),
      actions: automation.actions,
    },
    null,
    2
  );
}

export function importAutomation(json: string, profileId: string): {
  name: string;
  description?: string;
  profileId: string;
  actions: RecordedAction[];
} {
  const parsed = exportSchema.parse(JSON.parse(json));

  return {
    name: parsed.name,
    description: parsed.description,
    profileId,
    actions: parsed.actions.map((a) => ({
      ...a,
      id: uuidv4(),
      timestamp: typeof a.timestamp === 'number' ? a.timestamp : Date.now(),
    })),
  };
}

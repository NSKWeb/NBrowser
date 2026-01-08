import { api } from './api';
import type { PlaybackOptions, RecordedAction } from './automation-types';

export interface AutomationSummary {
  id: string;
  profileId?: string | null;
  name: string;
  description?: string | null;
  isActive: boolean;
  schedule?: string | null;
  lastRunAt?: string | null;
  runCount: number;
  successCount: number;
  failureCount: number;
  createdAt: string;
  updatedAt: string;
  profile?: { id: string; name: string } | null;
  _count?: {
    actions: number;
    runs: number;
    testRuns: number;
  };
}

export interface AutomationRun {
  id: string;
  automationId: string;
  status: string;
  startTime: string;
  endTime?: string | null;
  duration?: number | null;
  successCount: number;
  failureCount: number;
  videoUrl?: string | null;
  logs: string[];
}

export interface AutomationRunAction {
  id: string;
  runId: string;
  actionId: string;
  status: string;
  error?: string | null;
  duration?: number | null;
  screenshot?: string | null;
  createdAt: string;
}

class AutomationAPI {
  async listAutomations(): Promise<{ automations: AutomationSummary[] }> {
    const res = await api.get('/automations');
    return res.data.data;
  }

  async getAutomation(id: string): Promise<{ automation: any }> {
    const res = await api.get(`/automations/${id}`);
    return res.data.data;
  }

  async getActions(id: string): Promise<{ actions: any[] }> {
    const res = await api.get(`/automations/${id}/actions`);
    return res.data.data;
  }

  async createAction(
    automationId: string,
    action: { type: string; target?: any; value?: string; url?: string; waitTime?: number; scrollX?: number; scrollY?: number }
  ): Promise<{ action: any }> {
    const res = await api.post(`/automations/${automationId}/actions`, action);
    return res.data.data;
  }

  async updateAction(
    automationId: string,
    actionId: string,
    patch: Partial<RecordedAction> & { order?: number }
  ): Promise<{ action: any }> {
    const res = await api.put(`/automations/${automationId}/actions/${actionId}`, patch);
    return res.data.data;
  }

  async deleteAction(automationId: string, actionId: string): Promise<void> {
    await api.delete(`/automations/${automationId}/actions/${actionId}`);
  }

  async duplicateAutomation(automationId: string): Promise<{ automation: any }> {
    const res = await api.post(`/automations/${automationId}/duplicate`);
    return res.data.data;
  }

  async runAutomation(automationId: string, options?: PlaybackOptions): Promise<{ runId: string }> {
    const res = await api.post(`/automations/${automationId}/run`, { options });
    return res.data.data;
  }

  async listRuns(automationId: string): Promise<{ runs: AutomationRun[] }> {
    const res = await api.get(`/automations/${automationId}/runs`);
    return res.data.data;
  }

  async getRun(
    automationId: string,
    runId: string
  ): Promise<{ run: AutomationRun & { actions: AutomationRunAction[] } }> {
    const res = await api.get(`/automations/${automationId}/runs/${runId}`);
    return res.data.data;
  }

  async startRecording(profileId: string, url?: string): Promise<{ sessionId: string }> {
    const res = await api.post(`/profiles/${profileId}/automations/start-recording`, { url });
    return res.data.data;
  }

  async stopRecording(
    profileId: string,
    input: { sessionId: string; name: string; description?: string }
  ): Promise<{ automation: any }> {
    const res = await api.post(`/profiles/${profileId}/automations/stop-recording`, input);
    return res.data.data;
  }
}

export const automationAPI = new AutomationAPI();

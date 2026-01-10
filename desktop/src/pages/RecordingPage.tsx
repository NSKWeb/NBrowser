import { useEffect, useMemo, useState } from 'react';
import { Play, Square, Save, Link2 } from 'lucide-react';

type RecordedAction = {
  id: string;
  type: string;
  timestamp: number;
  target?: { selector: string; xpath?: string; text?: string };
  value?: string;
  url?: string;
  waitTime?: number;
  scrollX?: number;
  scrollY?: number;
};

const DEFAULT_API = 'http://localhost:4000/api';

export function RecordingPage() {
  const [apiUrl, setApiUrl] = useState(DEFAULT_API);
  const [accessToken, setAccessToken] = useState('');

  const [profileId, setProfileId] = useState('');
  const [startUrl, setStartUrl] = useState('https://example.com');

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [actions, setActions] = useState<RecordedAction[]>([]);
  const [automationName, setAutomationName] = useState('');
  const [automationDescription, setAutomationDescription] = useState('');
  const [savedAutomationId, setSavedAutomationId] = useState<string | null>(null);

  const headers = useMemo(() => {
    const h: Record<string, string> = { 'Content-Type': 'application/json' };
    if (accessToken.trim()) h.Authorization = `Bearer ${accessToken.trim()}`;
    return h;
  }, [accessToken]);

  const startRecording = async () => {
    setSavedAutomationId(null);
    const res = await fetch(`${apiUrl}/profiles/${profileId}/automations/start-recording`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ url: startUrl }),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json?.error?.message || 'Failed to start recording');
    }

    setSessionId(json.data.sessionId);
    setActions([]);
  };

  const stopRecording = async () => {
    if (!sessionId) return;

    const res = await fetch(`${apiUrl}/profiles/${profileId}/automations/stop-recording`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        sessionId,
        name: automationName || `Automation ${new Date().toLocaleString()}`,
        description: automationDescription,
      }),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json?.error?.message || 'Failed to stop recording');
    }

    setSavedAutomationId(json.data.automation?.id ?? null);
    setSessionId(null);
  };

  useEffect(() => {
    if (!sessionId) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`${apiUrl}/profiles/${profileId}/automations/recording/${sessionId}`, { headers });
        const json = await res.json();
        if (res.ok) {
          setActions(json.data.actions ?? []);
        }
      } catch {
        // ignore polling errors
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [apiUrl, headers, profileId, sessionId]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Recording</h1>
          <p className="text-dark-400">Start a Puppeteer-backed recording session and watch actions appear live.</p>
        </div>
      </div>

      <div className="card space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-dark-300 mb-1">Backend API</label>
            <input className="input" value={apiUrl} onChange={(e) => setApiUrl(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm text-dark-300 mb-1">Access Token</label>
            <input className="input" value={accessToken} onChange={(e) => setAccessToken(e.target.value)} placeholder="Paste JWT" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-dark-300 mb-1">Profile ID</label>
            <input className="input" value={profileId} onChange={(e) => setProfileId(e.target.value)} placeholder="cuid..." />
          </div>
          <div>
            <label className="block text-sm text-dark-300 mb-1">Start URL</label>
            <div className="flex gap-2">
              <input className="input" value={startUrl} onChange={(e) => setStartUrl(e.target.value)} />
              <button
                className="btn-secondary"
                onClick={() => window.open(startUrl, '_blank')}
                title="Open URL in system browser"
              >
                <Link2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-dark-300 mb-1">Automation name</label>
            <input className="input" value={automationName} onChange={(e) => setAutomationName(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm text-dark-300 mb-1">Description</label>
            <input className="input" value={automationDescription} onChange={(e) => setAutomationDescription(e.target.value)} />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!sessionId ? (
            <button
              className="btn-primary"
              onClick={() => void startRecording()}
              disabled={!profileId.trim()}
            >
              <Play className="w-4 h-4" />
              Start Recording
            </button>
          ) : (
            <button className="btn-secondary" onClick={() => void stopRecording()}>
              <Square className="w-4 h-4" />
              Stop & Save
            </button>
          )}

          {sessionId ? <span className="text-sm text-dark-400">Session: {sessionId}</span> : null}
          {savedAutomationId ? (
            <span className="text-sm text-emerald-400 flex items-center gap-2">
              <Save className="w-4 h-4" /> Saved: {savedAutomationId}
            </span>
          ) : null}
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Live Actions</h2>
          <span className="text-sm text-dark-400">{actions.length} recorded</span>
        </div>

        {actions.length === 0 ? (
          <p className="text-dark-400 text-center py-12">No actions yet. Interact with the recording browser window.</p>
        ) : (
          <div className="space-y-3">
            {actions.map((a, idx) => (
              <div key={a.id} className="p-4 rounded-lg bg-dark-800/40 border border-dark-700">
                <div className="flex items-center justify-between">
                  <div className="font-medium">{idx + 1}. {a.type}</div>
                  <div className="text-xs text-dark-400">{new Date(a.timestamp).toLocaleTimeString()}</div>
                </div>
                <div className="text-sm text-dark-300 mt-2 space-y-1">
                  {a.target?.selector ? <div><span className="text-dark-400">Selector:</span> {a.target.selector}</div> : null}
                  {a.url ? <div><span className="text-dark-400">URL:</span> {a.url}</div> : null}
                  {a.value ? <div><span className="text-dark-400">Value:</span> {a.value}</div> : null}
                  {a.waitTime ? <div><span className="text-dark-400">Wait:</span> {a.waitTime}ms</div> : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

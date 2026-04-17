import { useState, useEffect, useRef } from 'react';
import { Save, RotateCcw, Monitor } from 'lucide-react';
import { Preferences } from '../lib/types';

interface PreferencesPanelProps {
  onSave?: (preferences: Preferences) => void;
  onCancel?: () => void;
}

const categories = [
  { id: 'general', name: 'General', icon: Monitor },
  { id: 'automation', name: 'Automation', icon: Monitor },
  { id: 'performance', name: 'Performance', icon: Monitor },
  { id: 'privacy', name: 'Privacy', icon: Monitor },
  { id: 'updates', name: 'Updates', icon: Monitor },
];

export const PreferencesPanel: React.FC<PreferencesPanelProps> = ({ onSave, onCancel }) => {
  const [activeCategory, setActiveCategory] = useState('general');
  const [preferences, setPreferences] = useState<Preferences>({
    autoStart: false,
    theme: 'dark',
    language: 'en',
    autoCapture: true,
    captureQuality: 'medium',
    recordVideo: false,
    videoQuality: '720p',
    maxConcurrentRuns: 5,
    actionDelay: 1000,
    pageLoadTimeout: 30000,
    cleanDataOnExit: false,
    disableTelemetry: false,
    autoUpdate: true,
    checkForUpdatesInterval: 86400000,
  });

  const [initialPreferences, setInitialPreferences] = useState<Preferences | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const isInitialLoad = useRef(true);

  useEffect(() => {
    const loadPreferences = async () => {
      if (window.electronAPI) {
        const saved = await window.electronAPI.preferences.get();
        setPreferences(saved);
        setInitialPreferences(saved);
        setHasChanges(false);
      }
    };
    loadPreferences();
  }, []);

  useEffect(() => {
    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      return;
    }

    if (initialPreferences) {
      const changed = JSON.stringify(preferences) !== JSON.stringify(initialPreferences);
      setHasChanges(changed);
    }
  }, [preferences, initialPreferences]);

  const handleSave = async () => {
    if (window.electronAPI) {
      await window.electronAPI.preferences.save(preferences);
      setInitialPreferences(preferences);
      setHasChanges(false);
      onSave?.(preferences);
      window.electronAPI.notification.show({
        title: 'Preferences Saved',
        body: 'Your preferences have been saved successfully.',
        type: 'success',
      });
    }
  };

  const handleReset = async () => {
    if (window.electronAPI) {
      await window.electronAPI.preferences.reset();
      const resetPreferences = await window.electronAPI.preferences.get();
      setPreferences(resetPreferences);
      setInitialPreferences(resetPreferences);
      setHasChanges(false);
    }
  };

  const handleCancel = () => {
    onCancel?.();
  };

  const renderGeneralSettings = () => (
    <div className="pref-section space-y-6">
      <h3 className="text-lg font-semibold">General Settings</h3>
      
      <div className="pref-item">
        <label className="pref-label">
          <span>Theme</span>
          <span className="pref-description">Choose your preferred color scheme</span>
        </label>
        <select 
          className="input"
          value={preferences.theme}
          onChange={(e) => setPreferences({
            ...preferences,
            theme: e.target.value as 'dark' | 'light' | 'system'
          })}
        >
          <option value="dark">Dark</option>
          <option value="light">Light</option>
          <option value="system">System Default</option>
        </select>
      </div>

      <div className="pref-item">
        <label className="pref-label">
          <span>Language</span>
          <span className="pref-description">Select your preferred language</span>
        </label>
        <select 
          className="input"
          value={preferences.language}
          onChange={(e) => setPreferences({
            ...preferences,
            language: e.target.value
          })}
        >
          <option value="en">English</option>
          <option value="es">Spanish</option>
          <option value="fr">French</option>
          <option value="de">German</option>
          <option value="zh">Chinese</option>
        </select>
      </div>

      <div className="pref-item">
        <label className="pref-label">
          <input 
            type="checkbox" 
            className="checkbox"
            checked={preferences.autoStart}
            onChange={(e) => setPreferences({
              ...preferences,
              autoStart: e.target.checked
            })}
          />
          <div>
            <span>Launch at startup</span>
            <span className="pref-description">Start Nika Browser when you log in</span>
          </div>
        </label>
      </div>
    </div>
  );

  const renderAutomationSettings = () => (
    <div className="pref-section space-y-6">
      <h3 className="text-lg font-semibold">Automation Settings</h3>
      
      <div className="pref-item">
        <label className="pref-label">
          <input 
            type="checkbox" 
            className="checkbox"
            checked={preferences.autoCapture}
            onChange={(e) => setPreferences({
              ...preferences,
              autoCapture: e.target.checked
            })}
          />
          <div>
            <span>Auto-capture actions</span>
            <span className="pref-description">Automatically capture actions during recording</span>
          </div>
        </label>
      </div>

      <div className="pref-item">
        <label className="pref-label">
          <span>Capture Quality</span>
          <span className="pref-description">Quality of screenshot captures</span>
        </label>
        <select 
          className="input"
          value={preferences.captureQuality}
          onChange={(e) => setPreferences({
            ...preferences,
            captureQuality: e.target.value as 'low' | 'medium' | 'high'
          })}
        >
          <option value="low">Low (Faster)</option>
          <option value="medium">Medium (Balanced)</option>
          <option value="high">High (Better Quality)</option>
        </select>
      </div>

      <div className="pref-item">
        <label className="pref-label">
          <input 
            type="checkbox" 
            className="checkbox"
            checked={preferences.recordVideo}
            onChange={(e) => setPreferences({
              ...preferences,
              recordVideo: e.target.checked
            })}
          />
          <div>
            <span>Record video</span>
            <span className="pref-description">Record video of automation runs</span>
          </div>
        </label>
      </div>

      <div className="pref-item">
        <label className="pref-label">
          <span>Video Quality</span>
          <span className="pref-description">Resolution of recorded videos</span>
        </label>
        <select 
          className="input"
          value={preferences.videoQuality}
          onChange={(e) => setPreferences({
            ...preferences,
            videoQuality: e.target.value as '480p' | '720p' | '1080p'
          })}
          disabled={!preferences.recordVideo}
        >
          <option value="480p">480p</option>
          <option value="720p">720p</option>
          <option value="1080p">1080p</option>
        </select>
      </div>
    </div>
  );

  const renderPerformanceSettings = () => (
    <div className="pref-section space-y-6">
      <h3 className="text-lg font-semibold">Performance Settings</h3>
      
      <div className="pref-item">
        <label className="pref-label">
          <span>Max Concurrent Runs</span>
          <span className="pref-description">Maximum number of automations running simultaneously</span>
        </label>
        <input 
          type="number"
          className="input"
          value={preferences.maxConcurrentRuns}
          onChange={(e) => setPreferences({
            ...preferences,
            maxConcurrentRuns: parseInt(e.target.value) || 1
          })}
          min="1"
          max="20"
        />
      </div>

      <div className="pref-item">
        <label className="pref-label">
          <span>Action Delay (ms)</span>
          <span className="pref-description">Delay between automation actions</span>
        </label>
        <input 
          type="number"
          className="input"
          value={preferences.actionDelay}
          onChange={(e) => setPreferences({
            ...preferences,
            actionDelay: parseInt(e.target.value) || 0
          })}
          min="0"
          max="10000"
          step="100"
        />
      </div>

      <div className="pref-item">
        <label className="pref-label">
          <span>Page Load Timeout (ms)</span>
          <span className="pref-description">Maximum time to wait for page to load</span>
        </label>
        <input 
          type="number"
          className="input"
          value={preferences.pageLoadTimeout}
          onChange={(e) => setPreferences({
            ...preferences,
            pageLoadTimeout: parseInt(e.target.value) || 5000
          })}
          min="5000"
          max="120000"
          step="1000"
        />
      </div>
    </div>
  );

  const renderPrivacySettings = () => (
    <div className="pref-section space-y-6">
      <h3 className="text-lg font-semibold">Privacy Settings</h3>
      
      <div className="pref-item">
        <label className="pref-label">
          <input 
            type="checkbox" 
            className="checkbox"
            checked={preferences.cleanDataOnExit}
            onChange={(e) => setPreferences({
              ...preferences,
              cleanDataOnExit: e.target.checked
            })}
          />
          <div>
            <span>Clean data on exit</span>
            <span className="pref-description">Clear all session data when closing the app</span>
          </div>
        </label>
      </div>

      <div className="pref-item">
        <label className="pref-label">
          <input 
            type="checkbox" 
            className="checkbox"
            checked={preferences.disableTelemetry}
            onChange={(e) => setPreferences({
              ...preferences,
              disableTelemetry: e.target.checked
            })}
          />
          <div>
            <span>Disable telemetry</span>
            <span className="pref-description">Stop sending anonymous usage data</span>
          </div>
        </label>
      </div>
    </div>
  );

  const renderUpdatesSettings = () => (
    <div className="pref-section space-y-6">
      <h3 className="text-lg font-semibold">Update Settings</h3>
      
      <div className="pref-item">
        <label className="pref-label">
          <input 
            type="checkbox" 
            className="checkbox"
            checked={preferences.autoUpdate}
            onChange={(e) => setPreferences({
              ...preferences,
              autoUpdate: e.target.checked
            })}
          />
          <div>
            <span>Auto-update</span>
            <span className="pref-description">Automatically check for updates</span>
          </div>
        </label>
      </div>

      <div className="pref-item">
        <label className="pref-label">
          <span>Check for updates interval (hours)</span>
          <span className="pref-description">How often to check for updates</span>
        </label>
        <input 
          type="number"
          className="input"
          value={preferences.checkForUpdatesInterval / 3600000}
          onChange={(e) => setPreferences({
            ...preferences,
            checkForUpdatesInterval: (parseInt(e.target.value) || 24) * 3600000
          })}
          min="1"
          max="168"
          disabled={!preferences.autoUpdate}
        />
      </div>

      <div className="pref-item">
        <button
          className="btn btn-secondary"
          onClick={() => (window as any).electronAPI?.updates?.check()}
        >
          Check for Updates Now
        </button>
      </div>
    </div>
  );

  return (
    <div className="preferences-panel">
      <div className="preferences-sidebar">
        {categories.map(category => {
          const Icon = category.icon;
          return (
            <button
              key={category.id}
              className={`pref-category ${activeCategory === category.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(category.id)}
            >
              <Icon className="w-4 h-4" />
              {category.name}
            </button>
          );
        })}
      </div>

      <div className="preferences-content">
        <div className="preferences-header">
          <h2 className="text-xl font-bold">Preferences</h2>
        </div>

        <div className="preferences-body">
          {activeCategory === 'general' && renderGeneralSettings()}
          {activeCategory === 'automation' && renderAutomationSettings()}
          {activeCategory === 'performance' && renderPerformanceSettings()}
          {activeCategory === 'privacy' && renderPrivacySettings()}
          {activeCategory === 'updates' && renderUpdatesSettings()}
        </div>

        <div className="preferences-footer">
          <button 
            className="btn btn-secondary"
            onClick={handleReset}
            disabled={!hasChanges}
          >
            <RotateCcw className="w-4 h-4" />
            Reset to Defaults
          </button>
          <button 
            className="btn btn-secondary"
            onClick={handleCancel}
          >
            Cancel
          </button>
          <button 
            className="btn btn-primary"
            onClick={handleSave}
            disabled={!hasChanges}
          >
            <Save className="w-4 h-4" />
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
};

export default PreferencesPanel;

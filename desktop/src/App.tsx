import { useState, useEffect } from 'react';
import {
  Globe,
  LayoutDashboard,
  Layers,
  Zap,
  Settings,
  Minus,
  Square,
  X,
  ChevronRight,
} from 'lucide-react';
import { RecordingPage } from './pages/RecordingPage';
import { ProfileManager } from './components/ProfileManager';
import { ProfileSwitcher } from './components/ProfileSwitcher';
import { AutomationLibrary } from './components/AutomationLibrary';
import { PreferencesPanel } from './components/PreferencesPanel';
import { Profile } from './lib/types';

interface WindowControls {
  minimize: () => void;
  maximize: () => void;
  close: () => void;
  isMaximized: () => Promise<boolean>;
}

declare global {
  interface Window {
    electronAPI: {
      window: WindowControls;
      theme: {
        getSystemTheme: () => Promise<string>;
        onThemeUpdate: (callback: (theme: string) => void) => void;
      };
      preferences: {
        get: () => Promise<any>;
        save: (preferences: any) => Promise<any>;
        reset: () => Promise<any>;
      };
      notification: {
        show: (options: { title: string; body: string; type?: 'success' | 'error' | 'warning' }) => void;
      };
      dialog: {
        openFile: (options: any) => Promise<string | null>;
        saveFile: (options: any) => Promise<string | null>;
        showMessageBox: (options: any) => Promise<any>;
      };
      profile: {
        export: (profileId: string, profileData: any) => Promise<string | null>;
        import: () => Promise<any>;
      };
      error: {
        report: (error: { message: string; stack?: string }) => void;
      };
      on: (channel: string, callback: (...args: any[]) => void) => void;
      off: (channel: string, callback: (...args: any[]) => void) => void;
    };
  }
}

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Profiles', href: '/profiles', icon: Layers },
  { name: 'Automations', href: '/automations', icon: Zap },
  { name: 'Templates', href: '/templates', icon: Zap },
  { name: 'Recording', href: '/recording', icon: Zap },
  { name: 'Settings', href: '/settings', icon: Settings },
];

function App() {
  const [isMaximized, setIsMaximized] = useState(false);
  const [currentPath, setCurrentPath] = useState('/');
  const [showPreferences, setShowPreferences] = useState(false);

  // Mock profiles data (in real app, this would come from API)
  const [profiles, setProfiles] = useState<Profile[]>([
    {
      id: '1',
      name: 'Development',
      timezone: 'America/New_York',
      cookies: true,
      fingerprint: 'fp_123',
      automations: [],
      createdAt: new Date(),
      lastUsed: new Date(),
    },
    {
      id: '2',
      name: 'Marketing Bot',
      timezone: 'Europe/London',
      cookies: true,
      fingerprint: 'fp_456',
      automations: [],
      createdAt: new Date(),
      lastUsed: new Date(Date.now() - 3600000 * 2),
    },
  ]);

  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(profiles[0] || null);

  // Error handling
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      console.error('App error:', event.error);
      window.electronAPI?.error?.report({
        message: event.message,
        stack: event.error?.stack,
      });
    };

    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  // Window state
  useEffect(() => {
    const checkMaximized = async () => {
      if (window.electronAPI) {
        setIsMaximized(await window.electronAPI.window.isMaximized());
      }
    };
    checkMaximized();

    if (window.electronAPI?.window) {
      const interval = setInterval(checkMaximized, 1000);
      return () => clearInterval(interval);
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleShortcut = (action: string) => {
      switch (action) {
        case 'new-profile':
          setCurrentPath('/profiles');
          break;
        case 'open-preferences':
          setShowPreferences(true);
          break;
        case 'show-profiles':
          setCurrentPath('/profiles');
          break;
        case 'show-automations':
          setCurrentPath('/automations');
          break;
        case 'show-settings':
          setCurrentPath('/settings');
          break;
        case 'toggle-sidebar':
          // Toggle sidebar logic here
          break;
        case 'import-profile':
          handleImportProfile();
          break;
        case 'export-profile':
          if (selectedProfile) {
            handleExportProfile(selectedProfile.id);
          }
          break;
        case 'start-recording':
          setCurrentPath('/recording');
          break;
        case 'show-analytics':
          // Navigate to analytics
          break;
        case 'show-history':
          // Navigate to history
          break;
      }
    };

    const handleElectronEvent = (_: any, action: string) => {
      handleShortcut(action);
    };

    if (window.electronAPI) {
      window.electronAPI.on('shortcut-triggered', handleElectronEvent);
      window.electronAPI.on('show-preferences', () => setShowPreferences(true));
      window.electronAPI.on('new-profile', () => setCurrentPath('/profiles'));
      window.electronAPI.on('import-profile', handleImportProfile);
      window.electronAPI.on('export-profile', () => {
        if (selectedProfile) handleExportProfile(selectedProfile.id);
      });
      window.electronAPI.on('start-recording', () => setCurrentPath('/recording'));
    }

    return () => {
      if (window.electronAPI) {
        window.electronAPI.off('shortcut-triggered', handleElectronEvent);
      }
    };
  }, [selectedProfile]);

  const handleMaximize = async () => {
    await window.electronAPI?.window.maximize();
    setIsMaximized(await window.electronAPI?.window.isMaximized() ?? false);
  };

  const handleCreateProfile = () => {
    const newProfile: Profile = {
      id: Date.now().toString(),
      name: `Profile ${profiles.length + 1}`,
      timezone: 'UTC',
      cookies: false,
      automations: [],
      createdAt: new Date(),
    };
    setProfiles([...profiles, newProfile]);
    setSelectedProfile(newProfile);
    
    window.electronAPI?.notification?.show({
      title: 'Profile Created',
      body: `${newProfile.name} has been created successfully.`,
      type: 'success',
    });
  };

  const handleDeleteProfile = (profileId: string) => {
    setProfiles(profiles.filter(p => p.id !== profileId));
    if (selectedProfile?.id === profileId) {
      setSelectedProfile(profiles[0] || null);
    }
    
    window.electronAPI?.notification?.show({
      title: 'Profile Deleted',
      body: 'The profile has been deleted.',
      type: 'success',
    });
  };

  const handleDuplicateProfile = (profileId: string) => {
    const profile = profiles.find(p => p.id === profileId);
    if (!profile) return;

    const newProfile: Profile = {
      ...profile,
      id: Date.now().toString(),
      name: `${profile.name} (Copy)`,
      createdAt: new Date(),
    };
    setProfiles([...profiles, newProfile]);
    
    window.electronAPI?.notification?.show({
      title: 'Profile Duplicated',
      body: `${newProfile.name} has been created.`,
      type: 'success',
    });
  };

  const handleExportProfile = async (profileId: string) => {
    const profile = profiles.find(p => p.id === profileId);
    if (!profile || !window.electronAPI) return;

    try {
      const filePath = await window.electronAPI.profile.export(profileId, profile);
      if (filePath) {
        window.electronAPI.notification?.show({
          title: 'Profile Exported',
          body: `Exported to ${filePath}`,
          type: 'success',
        });
      }
    } catch (error) {
      window.electronAPI.notification?.show({
        title: 'Export Failed',
        body: 'Could not export profile.',
        type: 'error',
      });
    }
  };

  const handleImportProfile = async () => {
    if (!window.electronAPI) return;

    try {
      const profileData = await window.electronAPI.profile.import();
      if (profileData) {
        const newProfile: Profile = {
          ...profileData,
          id: Date.now().toString(),
          createdAt: new Date(),
        };
        setProfiles([...profiles, newProfile]);
        
        window.electronAPI.notification?.show({
          title: 'Profile Imported',
          body: `${newProfile.name} has been imported.`,
          type: 'success',
        });
      }
    } catch (error) {
      window.electronAPI.notification?.show({
        title: 'Import Failed',
        body: 'Could not import profile.',
        type: 'error',
      });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    
    files.forEach(file => {
      if (file.name.endsWith('.nikabrowser')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const profileData = JSON.parse(event.target?.result as string);
            const newProfile: Profile = {
              ...profileData,
              id: Date.now().toString(),
              createdAt: new Date(),
            };
            setProfiles(prev => [...prev, newProfile]);
            
            window.electronAPI?.notification?.show({
              title: 'Profile Imported',
              body: `${newProfile.name} has been imported.`,
              type: 'success',
            });
          } catch (error) {
            window.electronAPI?.notification?.show({
              title: 'Import Failed',
              body: 'Could not import profile file.',
              type: 'error',
            });
          }
        };
        reader.readAsText(file);
      }
    });
  };

  return (
    <div className="h-screen flex bg-dark-900 text-dark-100" onDragOver={handleDragOver} onDrop={handleDrop}>
      {/* Sidebar */}
      <aside className="w-64 bg-dark-900 border-r border-dark-800 flex flex-col">
        {/* Logo */}
        <div className="flex items-center gap-2 h-14 px-4 border-b border-dark-800">
          <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold gradient-text">Nika</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navigation.map((item) => (
            <a
              key={item.name}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                setCurrentPath(item.href);
              }}
              className={`${
                currentPath === item.href ? 'sidebar-link-active' : 'sidebar-link'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.name}</span>
              {item.href !== '/' && <ChevronRight className="w-4 h-4 ml-auto opacity-50" />}
            </a>
          ))}
        </nav>

        {/* User */}
        <div className="p-4 border-t border-dark-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center">
              <span className="text-sm font-semibold text-white">U</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">User</p>
              <p className="text-xs text-dark-400 truncate">user@example.com</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Title bar */}
        <div className="titlebar h-10 flex items-center justify-between bg-dark-900 border-b border-dark-800 select-none">
          <div className="flex items-center gap-4 px-4">
            {selectedProfile && (
              <ProfileSwitcher
                profiles={profiles}
                currentProfile={selectedProfile}
                onSwitchProfile={setSelectedProfile}
              />
            )}
          </div>
          <div className="flex titlebar-button">
            <button
              onClick={() => window.electronAPI?.window.minimize()}
              className="p-2 hover:bg-dark-700 transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              onClick={handleMaximize}
              className="p-2 hover:bg-dark-700 transition-colors"
            >
              {isMaximized ? (
                <Square className="w-3 h-3" />
              ) : (
                <Square className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              onClick={() => window.electronAPI?.window.close()}
              className="p-2 hover:bg-red-600 transition-colors rounded-tr-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-auto p-6">
          {currentPath === '/' && <Dashboard />}
          {currentPath === '/profiles' && (
            <ProfileManager
              profiles={profiles}
              selectedProfile={selectedProfile}
              onSelectProfile={setSelectedProfile}
              onCreateProfile={handleCreateProfile}
              onDeleteProfile={handleDeleteProfile}
              onDuplicateProfile={handleDuplicateProfile}
              onExportProfile={handleExportProfile}
              onImportProfile={handleImportProfile}
            />
          )}
          {currentPath === '/automations' && <AutomationsPage onRecord={() => setCurrentPath('/recording')} />}
          {currentPath === '/templates' && <TemplatesPage setCurrentPath={setCurrentPath} />}
          {currentPath === '/recording' && <RecordingPage />}
          {currentPath === '/settings' && (
            <div>
              <button className="btn btn-primary" onClick={() => setShowPreferences(true)}>
                <Settings className="w-4 h-4" />
                Open Preferences
              </button>
              <SettingsPage />
            </div>
          )}
        </main>
      </div>

      {/* Preferences Modal */}
      {showPreferences && (
        <div className="modal-overlay" onClick={() => setShowPreferences(false)}>
          <div className="modal-content preferences-modal" onClick={(e) => e.stopPropagation()}>
            <PreferencesPanel
              onSave={() => setShowPreferences(false)}
              onCancel={() => setShowPreferences(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// Dashboard Component
function Dashboard() {
  const stats = [
    { name: 'Active Profiles', value: '12', icon: Layers, color: 'primary' },
    { name: 'Automations', value: '8', icon: Zap, color: 'accent' },
    { name: 'Runs Today', value: '156', icon: Zap, color: 'success' },
    { name: 'Success Rate', value: '98.5%', icon: Zap, color: 'warning' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-dark-400">Welcome back! Here's your overview.</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.name} className="card-hover">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-dark-400">{stat.name}</p>
                <p className="text-3xl font-bold mt-1">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-lg bg-${stat.color}-500/20`}>
                <stat.icon className={`w-6 h-6 text-${stat.color}-400`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Recent Profiles</h2>
          <div className="space-y-3">
            {[
              { name: 'Development', status: 'active' },
              { name: 'Marketing Bot', status: 'idle' },
              { name: 'Scraper Alpha', status: 'running' },
            ].map((profile) => (
              <div
                key={profile.name}
                className="flex items-center justify-between p-3 rounded-lg bg-dark-800/50"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-dark-700 flex items-center justify-center">
                    <Layers className="w-5 h-5 text-dark-400" />
                  </div>
                  <div>
                    <p className="font-medium">{profile.name}</p>
                    <p className="text-sm text-dark-400">Chrome • Windows</p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-0.5 text-xs font-medium rounded-full ${
                    profile.status === 'running'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : profile.status === 'active'
                      ? 'bg-primary-500/20 text-primary-300'
                      : 'bg-dark-700 text-dark-300'
                  }`}
                >
                  {profile.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <button className="p-4 rounded-lg bg-dark-800/50 hover:bg-dark-800 transition-colors text-center">
              <Layers className="w-8 h-8 mx-auto mb-2 text-primary-400" />
              <p className="font-medium">New Profile</p>
            </button>
            <button className="p-4 rounded-lg bg-dark-800/50 hover:bg-dark-800 transition-colors text-center">
              <Zap className="w-8 h-8 mx-auto mb-2 text-accent-400" />
              <p className="font-medium">Record Action</p>
            </button>
            <button className="p-4 rounded-lg bg-dark-800/50 hover:bg-dark-800 transition-colors text-center">
              <Zap className="w-8 h-8 mx-auto mb-2 text-emerald-400" />
              <p className="font-medium">Import</p>
            </button>
            <button className="p-4 rounded-lg bg-dark-800/50 hover:bg-dark-800 transition-colors text-center">
              <Settings className="w-8 h-8 mx-auto mb-2 text-dark-400" />
              <p className="font-medium">Settings</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Placeholder pages
function AutomationsPage({ onRecord }: { onRecord: () => void }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Automations</h1>
          <p className="text-dark-400">Create and manage automation scripts</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={onRecord}>
            <Zap className="w-4 h-4" />
            Record
          </button>
          <button className="btn-primary">
            <Zap className="w-4 h-4" />
            New Automation
          </button>
        </div>
      </div>
      <div className="card">
        <p className="text-dark-400 text-center py-12">
          Create your first automation to get started
        </p>
      </div>
    </div>
  );
}

function TemplatesPage({ setCurrentPath }: { setCurrentPath: (path: string) => void }) {
  const handleSelectTemplate = (template: any) => {
    window.electronAPI?.notification?.show({
      title: 'Template Selected',
      body: `Using template: ${template.name}`,
      type: 'success',
    });
    setCurrentPath('/automations');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Automation Templates</h1>
        <p className="text-dark-400">Start with pre-built automation templates</p>
      </div>
      <AutomationLibrary onSelectTemplate={handleSelectTemplate} />
    </div>
  );
}

function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-dark-400">Configure your preferences</p>
      </div>
      <div className="card space-y-4">
        <h2 className="font-semibold">Appearance</h2>
        <div className="flex items-center justify-between">
          <span>Dark Mode</span>
          <span className="text-sm text-dark-400">Enabled</span>
        </div>
        <h2 className="font-semibold pt-4">Account</h2>
        <div className="flex items-center justify-between">
          <span>Email</span>
          <span className="text-dark-400">user@example.com</span>
        </div>
      </div>
    </div>
  );
}

export default App;

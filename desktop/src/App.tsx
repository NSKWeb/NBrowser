import { useState, useEffect } from 'react';
import {
  Globe,
  LayoutDashboard,
  Layers,
  Zap,
  Settings,
  LogOut,
  Minus,
  Square,
  X,
  ChevronRight,
} from 'lucide-react';
import { RecordingPage } from './pages/RecordingPage';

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
    };
  }
}

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Profiles', href: '/profiles', icon: Layers },
  { name: 'Automations', href: '/automations', icon: Zap },
  { name: 'Recording', href: '/recording', icon: Zap },
  { name: 'Settings', href: '/settings', icon: Settings },
];

function App() {
  const [isMaximized, setIsMaximized] = useState(false);
  const [currentPath, setCurrentPath] = useState('/');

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

  const handleMaximize = async () => {
    await window.electronAPI?.window.maximize();
    setIsMaximized(await window.electronAPI?.window.isMaximized() ?? false);
  };

  return (
    <div className="h-screen flex bg-dark-900 text-dark-100">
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
          <div className="flex-1" />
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
          {currentPath === '/profiles' && <ProfilesPage />}
          {currentPath === '/automations' && <AutomationsPage onRecord={() => setCurrentPath('/recording')} />}
          {currentPath === '/recording' && <RecordingPage />}
          {currentPath === '/settings' && <SettingsPage />}
        </main>
      </div>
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
        <p className="text-dark-400">Welcome back! Here&apos;s your overview.</p>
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
function ProfilesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Profiles</h1>
          <p className="text-dark-400">Manage your browser profiles</p>
        </div>
        <button className="btn-primary">
          <Layers className="w-4 h-4" />
          New Profile
        </button>
      </div>
      <div className="card">
        <p className="text-dark-400 text-center py-12">
          Create your first profile to get started
        </p>
      </div>
    </div>
  );
}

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

import { app, BrowserWindow, ipcMain, shell, nativeTheme, Menu, Tray, globalShortcut, Notification, dialog } from 'electron';
import { autoUpdater } from 'electron-updater';
import * as Sentry from '@sentry/electron';
import Store from 'electron-store';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Initialize store for window state and preferences
const store = new Store();

// Sentry initialization for crash reporting
function initializeCrashReporting() {
  if (process.env.SENTRY_DSN) {
    Sentry.init({
      dsn: process.env.SENTRY_DSN,
      environment: process.env.NODE_ENV || 'development',
      tracesSampleRate: 0.1,
    });
  }

  process.on('uncaughtException', (error) => {
    console.error('Uncaught exception:', error);
    Sentry.captureException(error);
  });

  process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled rejection at:', promise, 'reason:', reason);
    Sentry.captureException(reason);
  });
}

// Window state management
interface WindowState {
  x?: number;
  y?: number;
  width: number;
  height: number;
  isMaximized: boolean;
}

function loadWindowState(): WindowState {
  return store.get('windowState', {
    width: 1400,
    height: 900,
    isMaximized: false,
  }) as WindowState;
}

function saveWindowState(window: BrowserWindow) {
  const windowState: WindowState = {
    ...window.getBounds(),
    isMaximized: window.isMaximized(),
  };
  store.set('windowState', windowState);
}

// Preferences management
interface Preferences {
  // General
  autoStart: boolean;
  theme: 'dark' | 'light' | 'system';
  language: string;
  
  // Automation
  autoCapture: boolean;
  captureQuality: 'low' | 'medium' | 'high';
  recordVideo: boolean;
  videoQuality: '480p' | '720p' | '1080p';
  
  // Performance
  maxConcurrentRuns: number;
  actionDelay: number;
  pageLoadTimeout: number;
  
  // Privacy
  cleanDataOnExit: boolean;
  disableTelemetry: boolean;
  
  // Updates
  autoUpdate: boolean;
  checkForUpdatesInterval: number;
}

function loadPreferences(): Preferences {
  return store.get('preferences', {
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
    checkForUpdatesInterval: 86400000, // 24 hours
  }) as Preferences;
}

function savePreferences(preferences: Preferences) {
  store.set('preferences', preferences);
}

// Update Manager
class UpdateManager {
  private mainWindow: BrowserWindow;
  
  constructor(mainWindow: BrowserWindow) {
    this.mainWindow = mainWindow;
    this.setupUpdater();
  }
  
  private setupUpdater() {
    const preferences = loadPreferences();
    
    if (preferences.autoUpdate) {
      autoUpdater.checkForUpdatesAndNotify();
    }
    
    autoUpdater.on('update-available', () => {
      dialog.showMessageBox(this.mainWindow, {
        type: 'info',
        title: 'Update Available',
        message: 'A new version of Nika Browser is available.',
        buttons: ['Install Now', 'Later'],
      }).then((result) => {
        if (result.response === 0) {
          autoUpdater.downloadUpdate();
        }
      });
    });
    
    autoUpdater.on('update-downloaded', () => {
      dialog.showMessageBox(this.mainWindow, {
        type: 'info',
        title: 'Update Ready',
        message: 'The update is ready to install. Restart now?',
        buttons: ['Restart', 'Later'],
      }).then((result) => {
        if (result.response === 0) {
          autoUpdater.quitAndInstall();
        }
      });
    });
    
    autoUpdater.on('error', (error) => {
      console.error('Update error:', error);
    });
  }
  
  checkForUpdates() {
    autoUpdater.checkForUpdates();
  }
}

// Notification Manager
class NotificationManager {
  static showNotification(options: {
    title: string;
    body: string;
    icon?: string;
    tag?: string;
  }) {
    const notification = new Notification({
      title: options.title,
      body: options.body,
      icon: options.icon || path.join(__dirname, '../assets/icon.png'),
      timeoutType: 'default',
    });
    
    notification.show();
    
    return notification;
  }
  
  static showSuccess(title: string, body: string) {
    return this.showNotification({ title: `✓ ${title}`, body });
  }
  
  static showError(title: string, body: string) {
    return this.showNotification({ title: `✗ ${title}`, body });
  }
  
  static showWarning(title: string, body: string) {
    return this.showNotification({ title: `⚠ ${title}`, body });
  }
  
  static showAutomationComplete(automationName: string, status: 'success' | 'failed') {
    const title = status === 'success' ? 'Automation Complete' : 'Automation Failed';
    const body = `${automationName} ${status === 'success' ? 'completed successfully' : 'failed to complete'}`;
    return this.showNotification({ title, body });
  }
}

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let updateManager: UpdateManager | null = null;

// Keyboard shortcuts
const SHORTCUTS = {
  // Profile Management
  'new-profile': 'CommandOrControl+N',
  'import-profile': 'CommandOrControl+I',
  'export-profile': 'CommandOrControl+E',
  'switch-profile': 'CommandOrControl+Tab',
  
  // Automation
  'start-recording': 'CommandOrControl+Shift+R',
  'stop-recording': 'CommandOrControl+Shift+S',
  'run-automation': 'CommandOrControl+Shift+P',
  'pause-automation': 'CommandOrControl+Shift+L',
  
  // UI
  'toggle-sidebar': 'CommandOrControl+B',
  'focus-search': 'CommandOrControl+F',
  'open-preferences': 'CommandOrControl+,',
  'toggle-devtools': 'CommandOrControl+Shift+I',
  
  // Navigation
  'show-profiles': 'CommandOrControl+1',
  'show-automations': 'CommandOrControl+2',
  'show-history': 'CommandOrControl+3',
  'show-analytics': 'CommandOrControl+4',
  'show-settings': 'CommandOrControl+5',
};

function registerShortcuts(mainWindow: BrowserWindow) {
  Object.entries(SHORTCUTS).forEach(([action, accelerator]) => {
    globalShortcut.register(accelerator, () => {
      if (mainWindow) {
        mainWindow.webContents.send('shortcut-triggered', action);
      }
    });
  });
}

function unregisterShortcuts() {
  globalShortcut.unregisterAll();
}

// System tray
function createTray(mainWindow: BrowserWindow) {
  const iconPath = path.join(__dirname, '../assets/tray-icon.png');
  
  // Create a default icon if it doesn't exist
  try {
    tray = new Tray(iconPath);
  } catch (error) {
    console.warn('Could not load tray icon, using default');
    // Electron will use default icon
  }
  
  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show Nika Browser',
      click: () => {
        mainWindow.show();
        mainWindow.focus();
      }
    },
    {
      label: 'Active Profiles',
      submenu: []
    },
    { type: 'separator' },
    {
      label: 'Recent Automations',
      submenu: []
    },
    { type: 'separator' },
    {
      label: 'Start Recording',
      click: () => mainWindow.webContents.send('start-recording')
    },
    {
      label: 'Run Last Automation',
      click: () => mainWindow.webContents.send('run-last-automation')
    },
    { type: 'separator' },
    {
      label: 'Preferences',
      click: () => mainWindow.webContents.send('show-preferences')
    },
    {
      label: 'Check for Updates',
      click: () => updateManager?.checkForUpdates()
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => app.quit()
    }
  ]);
  
  if (tray) {
    tray.setContextMenu(contextMenu);
    
    tray.on('click', () => {
      if (mainWindow.isVisible()) {
        mainWindow.hide();
      } else {
        mainWindow.show();
        mainWindow.focus();
      }
    });
    
    tray.setToolTip('Nika Browser');
  }
}

// Menu creation
function createMenu(mainWindow: BrowserWindow) {
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: 'Nika Browser',
      submenu: [
        { label: 'About Nika', role: 'about' },
        { type: 'separator' },
        { 
          label: 'Preferences', 
          accelerator: 'CmdOrCtrl+,', 
          click: () => mainWindow.webContents.send('show-preferences') 
        },
        { type: 'separator' },
        { 
          label: 'Check for Updates', 
          click: () => updateManager?.checkForUpdates() 
        },
        { type: 'separator' },
        { label: 'Quit', accelerator: 'CmdOrCtrl+Q', role: 'quit' },
      ]
    },
    {
      label: 'File',
      submenu: [
        { 
          label: 'New Profile', 
          accelerator: 'CmdOrCtrl+N', 
          click: () => mainWindow.webContents.send('new-profile') 
        },
        { 
          label: 'Import Profile', 
          accelerator: 'CmdOrCtrl+I', 
          click: () => mainWindow.webContents.send('import-profile') 
        },
        { 
          label: 'Export Profile', 
          accelerator: 'CmdOrCtrl+E', 
          click: () => mainWindow.webContents.send('export-profile') 
        },
        { type: 'separator' },
        { label: 'Close Window', accelerator: 'CmdOrCtrl+W', role: 'close' },
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { label: 'Undo', accelerator: 'CmdOrCtrl+Z', role: 'undo' },
        { label: 'Redo', accelerator: 'CmdOrCtrl+Y', role: 'redo' },
        { type: 'separator' },
        { label: 'Cut', accelerator: 'CmdOrCtrl+X', role: 'cut' },
        { label: 'Copy', accelerator: 'CmdOrCtrl+C', role: 'copy' },
        { label: 'Paste', accelerator: 'CmdOrCtrl+V', role: 'paste' },
        { label: 'Select All', accelerator: 'CmdOrCtrl+A', role: 'selectAll' },
      ]
    },
    {
      label: 'View',
      submenu: [
        { label: 'Reload', accelerator: 'CmdOrCtrl+R', role: 'reload' },
        { label: 'Force Reload', accelerator: 'CmdOrCtrl+Shift+R', role: 'forceReload' },
        { label: 'Toggle DevTools', accelerator: 'CmdOrCtrl+Shift+I', role: 'toggleDevTools' },
        { type: 'separator' },
        { label: 'Toggle Fullscreen', accelerator: 'F11', role: 'togglefullscreen' },
        { label: 'Reset Zoom', accelerator: 'CmdOrCtrl+0', role: 'resetZoom' },
        { label: 'Zoom In', accelerator: 'CmdOrCtrl+=', role: 'zoomIn' },
        { label: 'Zoom Out', accelerator: 'CmdOrCtrl+-', role: 'zoomOut' },
      ]
    },
    {
      label: 'Automation',
      submenu: [
        { 
          label: 'Start Recording', 
          accelerator: 'CmdOrCtrl+Shift+R', 
          click: () => mainWindow.webContents.send('start-recording') 
        },
        { 
          label: 'Stop Recording', 
          accelerator: 'CmdOrCtrl+Shift+S', 
          click: () => mainWindow.webContents.send('stop-recording') 
        },
        { 
          label: 'Run Automation', 
          accelerator: 'CmdOrCtrl+Shift+P', 
          click: () => mainWindow.webContents.send('run-automation') 
        },
        { type: 'separator' },
        { 
          label: 'Edit Automation', 
          click: () => mainWindow.webContents.send('edit-automation') 
        },
        { 
          label: 'Duplicate Automation', 
          click: () => mainWindow.webContents.send('duplicate-automation') 
        },
      ]
    },
    {
      label: 'Help',
      submenu: [
        { 
          label: 'Documentation', 
          click: () => shell.openExternal('https://docs.nikabrowser.com') 
        },
        { 
          label: 'Report Bug', 
          click: () => shell.openExternal('https://github.com/nikabrowser/issues') 
        },
        { type: 'separator' },
        { 
          label: 'Check for Updates', 
          click: () => updateManager?.checkForUpdates() 
        },
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

function createWindow() {
  const windowState = loadWindowState();
  
  mainWindow = new BrowserWindow({
    ...windowState,
    minWidth: 1000,
    minHeight: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      sandbox: true,
    },
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#0f172a',
      symbolColor: '#ffffff',
      height: 40,
    },
    backgroundColor: '#0f172a',
    show: false,
    frame: false,
  });

  const startUrl = process.env.ELECTRON_START_URL || `file://${path.join(__dirname, '../dist/index.html')}`;
  
  if (process.env.ELECTRON_START_URL) {
    mainWindow.loadURL(startUrl);
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
    
    // Restore maximized state if needed
    const savedState = loadWindowState();
    if (savedState.isMaximized) {
      mainWindow?.maximize();
    }
  });

  mainWindow.on('close', () => {
    saveWindowState(mainWindow!);
    mainWindow = null;
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
  
  // Create menu and tray
  createMenu(mainWindow);
  createTray(mainWindow);
  
  // Register shortcuts
  registerShortcuts(mainWindow);
  
  // Initialize update manager
  updateManager = new UpdateManager(mainWindow);
}

app.whenReady().then(() => {
  // Initialize crash reporting
  initializeCrashReporting();
  
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  unregisterShortcuts();
});

// Window controls
ipcMain.handle('window:minimize', () => {
  mainWindow?.minimize();
});

ipcMain.handle('window:maximize', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow?.maximize();
  }
});

ipcMain.handle('window:close', () => {
  mainWindow?.close();
});

ipcMain.handle('window:isMaximized', () => {
  return mainWindow?.isMaximized();
});

// Theme handling
ipcMain.handle('theme:getSystemTheme', () => {
  return nativeTheme.shouldUseDarkColors ? 'dark' : 'light';
});

nativeTheme.on('updated', () => {
  mainWindow?.webContents.send('theme:updated', nativeTheme.shouldUseDarkColors ? 'dark' : 'light');
});

// Preferences handling
ipcMain.handle('preferences:get', () => {
  return loadPreferences();
});

ipcMain.handle('preferences:save', (_, preferences: Preferences) => {
  savePreferences(preferences);
  return { success: true };
});

ipcMain.handle('preferences:reset', () => {
  store.delete('preferences');
  return { success: true };
});

// Notifications
ipcMain.on('notification:show', (_, options: { title: string; body: string; type?: 'success' | 'error' | 'warning' }) => {
  switch (options.type) {
    case 'success':
      NotificationManager.showSuccess(options.title, options.body);
      break;
    case 'error':
      NotificationManager.showError(options.title, options.body);
      break;
    case 'warning':
      NotificationManager.showWarning(options.title, options.body);
      break;
    default:
      NotificationManager.showNotification(options);
  }
});

// Updates
ipcMain.on('updates:check', () => {
  updateManager?.checkForUpdates();
});

// File dialogs
ipcMain.handle('dialog:openFile', async (_, options: { title: string; filters: Electron.FileFilter[] }) => {
  if (!mainWindow) return null;
  
  const result = await dialog.showOpenDialog(mainWindow, {
    title: options.title,
    filters: options.filters,
    properties: ['openFile'],
  });
  
  if (result.canceled) return null;
  
  return result.filePaths[0];
});

ipcMain.handle('dialog:saveFile', async (_, options: { title: string; filters: Electron.FileFilter[]; defaultPath?: string }) => {
  if (!mainWindow) return null;
  
  const result = await dialog.showSaveDialog(mainWindow, {
    title: options.title,
    filters: options.filters,
    defaultPath: options.defaultPath,
  });
  
  if (result.canceled) return null;
  
  return result.filePath;
});

ipcMain.handle('dialog:showMessageBox', async (_, options: Electron.MessageBoxOptions) => {
  if (!mainWindow) return { response: -1 };
  
  const result = await dialog.showMessageBox(mainWindow, options);
  return result;
});

// Profile management
ipcMain.handle('profile:export', async (_, _profileId: string, profileData: any) => {
  if (!mainWindow) return null;
  
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Export Profile',
    filters: [{ name: 'Nika Profile', extensions: ['nikabrowser'] }],
    defaultPath: `${profileData.name || 'profile'}.nikabrowser`,
  });
  
  if (result.canceled) return null;
  
  const fs = await import('fs');
  fs.writeFileSync(result.filePath, JSON.stringify(profileData, null, 2));
  
  return result.filePath;
});

ipcMain.handle('profile:import', async () => {
  if (!mainWindow) return null;
  
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Import Profile',
    filters: [{ name: 'Nika Profile', extensions: ['nikabrowser'] }],
    properties: ['openFile'],
  });
  
  if (result.canceled) return null;
  
  const fs = await import('fs');
  const data = fs.readFileSync(result.filePaths[0], 'utf-8');
  return JSON.parse(data);
});

// Error reporting
ipcMain.on('error:report', (_, error: { message: string; stack?: string }) => {
  console.error('Renderer process error:', error);
  Sentry.captureException(new Error(error.message));
});

import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  // Window controls
  window: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close'),
    isMaximized: () => ipcRenderer.invoke('window:isMaximized'),
  },
  
  // Theme handling
  theme: {
    getSystemTheme: () => ipcRenderer.invoke('theme:getSystemTheme'),
    onThemeUpdate: (callback: (theme: string) => void) => {
      ipcRenderer.on('theme:updated', (_, theme) => callback(theme));
    },
  },
  
  // Preferences
  preferences: {
    get: () => ipcRenderer.invoke('preferences:get'),
    save: (preferences: any) => ipcRenderer.invoke('preferences:save', preferences),
    reset: () => ipcRenderer.invoke('preferences:reset'),
  },
  
  // Notifications
  notification: {
    show: (options: { title: string; body: string; type?: 'success' | 'error' | 'warning' }) => {
      ipcRenderer.send('notification:show', options);
    },
  },
  
  // Updates
  updates: {
    check: () => ipcRenderer.send('updates:check'),
  },
  
  // Dialogs
  dialog: {
    openFile: (options: { title: string; filters: any[] }) => ipcRenderer.invoke('dialog:openFile', options),
    saveFile: (options: { title: string; filters: any[]; defaultPath?: string }) => ipcRenderer.invoke('dialog:saveFile', options),
    showMessageBox: (options: any) => ipcRenderer.invoke('dialog:showMessageBox', options),
  },
  
  // Profile management
  profile: {
    export: (profileId: string, profileData: any) => ipcRenderer.invoke('profile:export', profileId, profileData),
    import: () => ipcRenderer.invoke('profile:import'),
  },
  
  // Error reporting
  error: {
    report: (error: { message: string; stack?: string }) => ipcRenderer.send('error:report', error),
  },
  
  // Event listeners
  on: (channel: string, callback: (...args: any[]) => void) => {
    ipcRenderer.on(channel, (_, ...args) => callback(...args));
  },
  
  off: (channel: string, callback: (...args: any[]) => void) => {
    ipcRenderer.removeListener(channel, callback);
  },
});

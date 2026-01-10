export const SHORTCUTS = {
  // Profile Management
  'new-profile': 'CmdOrCtrl+N',
  'import-profile': 'CmdOrCtrl+I',
  'export-profile': 'CmdOrCtrl+E',
  'switch-profile': 'CmdOrCtrl+Tab',
  
  // Automation
  'start-recording': 'CmdOrCtrl+Shift+R',
  'stop-recording': 'CmdOrCtrl+Shift+S',
  'run-automation': 'CmdOrCtrl+Shift+P',
  'pause-automation': 'CmdOrCtrl+Shift+L',
  
  // UI
  'toggle-sidebar': 'CmdOrCtrl+B',
  'focus-search': 'CmdOrCtrl+F',
  'open-preferences': 'CmdOrCtrl+,',
  'toggle-devtools': 'CmdOrCtrl+Shift+I',
  
  // Navigation
  'show-profiles': 'CmdOrCtrl+1',
  'show-automations': 'CmdOrCtrl+2',
  'show-history': 'CmdOrCtrl+3',
  'show-analytics': 'CmdOrCtrl+4',
  'show-settings': 'CmdOrCtrl+5',
} as const;

export type ShortcutAction = keyof typeof SHORTCUTS;

export function getShortcutDescription(action: ShortcutAction): string {
  const descriptions: Record<ShortcutAction, string> = {
    'new-profile': 'Create new profile',
    'import-profile': 'Import profile from file',
    'export-profile': 'Export profile to file',
    'switch-profile': 'Switch between profiles',
    'start-recording': 'Start automation recording',
    'stop-recording': 'Stop automation recording',
    'run-automation': 'Run selected automation',
    'pause-automation': 'Pause running automation',
    'toggle-sidebar': 'Toggle sidebar visibility',
    'focus-search': 'Focus search bar',
    'open-preferences': 'Open preferences panel',
    'toggle-devtools': 'Toggle developer tools',
    'show-profiles': 'Navigate to profiles',
    'show-automations': 'Navigate to automations',
    'show-history': 'Navigate to history',
    'show-analytics': 'Navigate to analytics',
    'show-settings': 'Navigate to settings',
  };
  
  return descriptions[action];
}

export interface Profile {
  id: string;
  name: string;
  description?: string;
  timezone: string;
  userAgent?: string;
  cookies: boolean;
  fingerprint?: string;
  automations?: Automation[];
  lastUsed?: Date;
  createdAt: Date;
  updatedAt?: Date;
  screenWidth?: number;
  screenHeight?: number;
  proxy?: string;
  isActive?: boolean;
  _count?: {
    automations: number;
    testRuns: number;
  };
}

export interface Automation {
  id: string;
  name: string;
  description?: string;
  profileId: string;
  actions: AutomationAction[];
  status: 'idle' | 'running' | 'paused' | 'completed' | 'failed';
  lastRun?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AutomationAction {
  id: string;
  type: 'navigate' | 'click' | 'type' | 'wait' | 'scroll' | 'select' | 'upload' | 'extract' | 'assert';
  target?: {
    selector?: string;
    xpath?: string;
    text?: string;
  };
  value?: string;
  url?: string;
  waitTime?: number;
  scrollX?: number;
  scrollY?: number;
  timeout?: number;
}

export interface AutomationTemplate {
  id: string;
  name: string;
  description: string;
  actions: AutomationAction[];
  variables?: TemplateVariable[];
}

export interface TemplateVariable {
  name: string;
  type: 'text' | 'url' | 'email' | 'password' | 'number';
  defaultValue?: string;
  required: boolean;
}

export interface Preferences {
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

export interface NotificationOptions {
  title: string;
  body: string;
  type?: 'success' | 'error' | 'warning';
}

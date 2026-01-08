export type RecordedActionType =
  | 'click'
  | 'type'
  | 'navigate'
  | 'wait'
  | 'scroll'
  | 'submit'
  | 'select'
  | 'hover'
  | 'screenshot';

export interface RecordedAction {
  id: string;
  type: RecordedActionType;
  timestamp: number;
  duration?: number;

  target?: {
    selector: string;
    text?: string;
    xpath?: string;
    coordinates?: { x: number; y: number };
  };

  value?: string;
  url?: string;
  waitTime?: number;
  scrollX?: number;
  scrollY?: number;

  screenshot?: string;
  error?: string;
}

export interface RecordedScript {
  id: string;
  profileId: string;
  name: string;
  description: string;
  actions: RecordedAction[];
  createdAt: string;
  updatedAt: string;
  runCount: number;
  successCount: number;
  failureCount: number;
}

export interface PlaybackOptions {
  headless?: boolean;
  slowMo?: number;
  timeout?: number;
  retryFailed?: boolean;
  maxRetries?: number;
  screenshot?: boolean;
  video?: boolean;
}

export interface AutomationConfig {
  actionDelay: number;
  pageLoadTimeout: number;
  elementWaitTimeout: number;

  headless: boolean;
  slowMo: number;

  skipOnError: boolean;
  maxRetries: number;
  retryDelay: number;

  verbose: boolean;
  captureScreenshots: boolean;
  recordVideo: boolean;
}

export const defaultAutomationConfig: AutomationConfig = {
  actionDelay: 150,
  pageLoadTimeout: 30_000,
  elementWaitTimeout: 10_000,

  headless: true,
  slowMo: 0,

  skipOnError: false,
  maxRetries: 2,
  retryDelay: 750,

  verbose: false,
  captureScreenshots: true,
  recordVideo: false,
};

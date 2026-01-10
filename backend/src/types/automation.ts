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

export interface RecordedActionTarget {
  selector: string;
  text?: string;
  xpath?: string;
  coordinates?: { x: number; y: number };
}

export interface RecordedAction {
  id: string;
  type: RecordedActionType;
  timestamp: number;
  duration?: number;
  target?: RecordedActionTarget;
  value?: string;
  url?: string;
  waitTime?: number;
  scrollX?: number;
  scrollY?: number;
  screenshot?: string;
  error?: string;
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

export interface PlaybackResult {
  automationId: string;
  profileId: string;
  status: 'completed' | 'failed' | 'paused';
  startTime: Date;
  endTime: Date;
  duration: number;
  actions: Array<{
    actionId: string;
    type: string;
    status: 'success' | 'failed' | 'skipped';
    error?: string;
    duration: number;
    screenshot?: string;
  }>;
  videoUrl?: string;
  errorMessage?: string;
  logOutput: string[];
}

export interface ErrorHandler {
  type: 'skip' | 'retry' | 'pause' | 'abort';
  maxRetries?: number;
  waitBeforeRetry?: number;
}

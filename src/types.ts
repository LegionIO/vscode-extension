export interface Task {
  id: number;
  status: 'queued' | 'running' | 'complete' | 'failed' | 'canceled';
  extension: string;
  runner: string;
  created_at: string;
  updated_at: string;
  params?: Record<string, unknown>;
  result?: unknown;
  error?: string;
}

export interface Runner {
  name: string;
  description?: string;
  params?: Record<string, unknown>;
}

export interface Extension {
  name: string;
  version: string;
  description?: string;
  runners: Runner[];
}

export interface HealthStatus {
  status: 'ok' | 'degraded' | 'error';
  version?: string;
  uptime?: number;
  transport?: string;
  database?: string;
}

export interface ApiError {
  error: string;
  message?: string;
}

export interface SubmitTaskParams {
  extension: string;
  runner: string;
  params?: Record<string, unknown>;
}

export interface InvokeRunnerParams {
  extension: string;
  runner: string;
  params?: Record<string, unknown>;
}

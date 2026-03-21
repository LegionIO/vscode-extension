import * as vscode from 'vscode';
import type { Task, Extension, HealthStatus, SubmitTaskParams, InvokeRunnerParams } from './types';

export class LegionClient {
  private get config(): vscode.WorkspaceConfiguration {
    return vscode.workspace.getConfiguration('legionio');
  }

  private get baseUrl(): string {
    return (this.config.get<string>('apiUrl') ?? 'http://localhost:4567').replace(/\/$/, '');
  }

  private get headers(): Record<string, string> {
    const h: Record<string, string> = { 'Content-Type': 'application/json' };
    const key = this.config.get<string>('apiKey') ?? '';
    if (key) {
      h['Authorization'] = `Bearer ${key}`;
    }
    return h;
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const response = await fetch(url, {
      ...options,
      headers: { ...this.headers, ...(options.headers as Record<string, string> ?? {}) },
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`LegionIO API ${response.status}: ${body}`);
    }

    return response.json() as Promise<T>;
  }

  async getTasks(): Promise<Task[]> {
    return this.request<Task[]>('/tasks');
  }

  async getExtensions(): Promise<Extension[]> {
    return this.request<Extension[]>('/extensions');
  }

  async submitTask(params: SubmitTaskParams): Promise<Task> {
    return this.request<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  async invokeRunner(params: InvokeRunnerParams): Promise<unknown> {
    const { extension, runner, params: runnerParams } = params;
    return this.request<unknown>(`/extensions/${extension}/runners/${runner}/invoke`, {
      method: 'POST',
      body: JSON.stringify(runnerParams ?? {}),
    });
  }

  async getHealth(): Promise<HealthStatus> {
    return this.request<HealthStatus>('/health');
  }
}

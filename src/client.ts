import * as vscode from 'vscode';
import type {
  ApiResponse,
  ApiCollectionResponse,
  Extension,
  ExtensionDetail,
  RunnerSummary,
  FunctionDetail,
  HealthStatus,
  ReadyStatus,
  Task,
  TaskInput,
  TaskCreated,
  Node,
  LlmInferenceRequest,
  LlmInferenceResponse,
  LlmProvidersResponse,
  Stats,
} from './types';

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

  async getHealth(): Promise<HealthStatus> {
    const resp = await this.request<ApiResponse<HealthStatus>>('/api/health');
    return resp.data;
  }

  async getReady(): Promise<ReadyStatus> {
    const resp = await this.request<ApiResponse<ReadyStatus>>('/api/ready');
    return resp.data;
  }

  // Tasks
  async getTasks(status?: string): Promise<Task[]> {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    const resp = await this.request<ApiCollectionResponse<Task>>(`/api/tasks${query}`);
    return resp.data;
  }

  async getTask(id: number): Promise<Task> {
    const resp = await this.request<ApiResponse<Task>>(`/api/tasks/${id}`);
    return resp.data;
  }

  async submitTask(params: TaskInput): Promise<TaskCreated> {
    const resp = await this.request<ApiResponse<TaskCreated>>('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(params),
    });
    return resp.data;
  }

  async deleteTask(id: number): Promise<void> {
    await this.request<ApiResponse<{ deleted: boolean }>>(`/api/tasks/${id}`, {
      method: 'DELETE',
    });
  }

  // Extensions
  async getExtensions(): Promise<Extension[]> {
    const resp = await this.request<ApiResponse<Extension[]>>('/api/extensions');
    return resp.data;
  }

  async getExtensionCatalog(): Promise<ExtensionDetail[]> {
    const resp = await this.request<ApiResponse<ExtensionDetail[]>>('/api/extension_catalog');
    return resp.data;
  }

  async getExtensionDetail(name: string): Promise<ExtensionDetail> {
    const resp = await this.request<ApiResponse<ExtensionDetail>>(`/api/extension_catalog/${encodeURIComponent(name)}`);
    return resp.data;
  }

  async getRunners(extensionName: string): Promise<RunnerSummary[]> {
    const resp = await this.request<ApiResponse<RunnerSummary[]>>(
      `/api/extension_catalog/${encodeURIComponent(extensionName)}/runners`,
    );
    return resp.data;
  }

  async getFunctions(extensionName: string, runnerName: string): Promise<FunctionDetail[]> {
    const resp = await this.request<ApiResponse<FunctionDetail[]>>(
      `/api/extension_catalog/${encodeURIComponent(extensionName)}/runners/${encodeURIComponent(runnerName)}/functions`,
    );
    return resp.data;
  }

  async invokeFunction(
    extensionName: string,
    runnerName: string,
    functionName: string,
    payload: Record<string, unknown> = {},
  ): Promise<TaskCreated> {
    const resp = await this.request<ApiResponse<TaskCreated>>(
      `/api/extension_catalog/${encodeURIComponent(extensionName)}/runners/${encodeURIComponent(runnerName)}/functions/${encodeURIComponent(functionName)}/invoke`,
      { method: 'POST', body: JSON.stringify(payload) },
    );
    return resp.data;
  }

  // Nodes
  async getNodes(active?: boolean): Promise<Node[]> {
    const query = active !== undefined ? `?active=${active}` : '';
    const resp = await this.request<ApiCollectionResponse<Node>>(`/api/nodes${query}`);
    return resp.data;
  }

  // LLM
  async llmInference(request: LlmInferenceRequest): Promise<LlmInferenceResponse> {
    const resp = await this.request<ApiResponse<LlmInferenceResponse>>('/api/llm/inference', {
      method: 'POST',
      body: JSON.stringify(request),
    });
    return resp.data;
  }

  async llmInferenceStream(
    request: LlmInferenceRequest,
    onDelta: (text: string) => void,
    onToolCall?: (toolCall: { toolCallId: string; toolName: string; args: Record<string, unknown> }) => void,
    onDone?: (event: Record<string, unknown>) => void,
  ): Promise<void> {
    const url = `${this.baseUrl}/api/llm/inference`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { ...this.headers, 'Accept': 'text/event-stream' },
      body: JSON.stringify({ ...request, stream: true }),
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`LegionIO API ${response.status}: ${body}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No response body for streaming');
    }

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      let currentEvent = '';
      for (const line of lines) {
        if (line.startsWith('event: ')) {
          currentEvent = line.slice(7).trim();
        } else if (line.startsWith('data: ') && currentEvent) {
          const data = line.slice(6);
          try {
            const parsed = JSON.parse(data) as Record<string, unknown>;
            switch (currentEvent) {
              case 'text-delta':
                if (typeof parsed.delta === 'string') {
                  onDelta(parsed.delta);
                }
                break;
              case 'tool-call':
                onToolCall?.({
                  toolCallId: parsed.toolCallId as string,
                  toolName: parsed.toolName as string,
                  args: (parsed.args as Record<string, unknown>) ?? {},
                });
                break;
              case 'done':
                onDone?.(parsed);
                break;
              case 'error': {
                const msg = (parsed.message as string) ?? 'Stream error';
                throw new Error(msg);
              }
            }
          } catch (e) {
            if (e instanceof Error && e.message !== 'Stream error') {
              // JSON parse error — skip malformed event
            } else {
              throw e;
            }
          }
          currentEvent = '';
        } else if (line === '') {
          currentEvent = '';
        }
      }
    }
  }

  async getLlmProviders(): Promise<LlmProvidersResponse> {
    const resp = await this.request<ApiResponse<LlmProvidersResponse>>('/api/llm/providers');
    return resp.data;
  }

  // Stats
  async getStats(): Promise<Stats> {
    const resp = await this.request<ApiResponse<Stats>>('/api/stats');
    return resp.data;
  }
}

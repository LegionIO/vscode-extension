export interface ApiMeta {
  timestamp: string;
  node: string;
}

export interface ApiCollectionMeta extends ApiMeta {
  total: number;
  limit: number;
  offset: number;
}

export interface ApiResponse<T> {
  data: T;
  meta: ApiMeta;
}

export interface ApiCollectionResponse<T> {
  data: T[];
  meta: ApiCollectionMeta;
}

export interface ApiError {
  error: { code: string; message: string };
  meta: ApiMeta;
}

export interface HealthStatus {
  status: string;
  version?: string;
}

export interface ReadyStatus {
  ready: boolean;
  components: Record<string, boolean>;
}

export interface Task {
  id: number;
  function_id: number;
  status: string;
  payload?: Record<string, unknown>;
  worker_id?: string | null;
  created_at: string;
  updated_at: string;
  metering?: TaskMetering;
}

export interface TaskMetering {
  total_tokens: number;
  input_tokens: number;
  output_tokens: number;
  thinking_tokens: number;
  total_calls: number;
  avg_latency_ms: number;
  provider: string[];
  model: string[];
}

export interface TaskInput {
  runner_class: string;
  function: string;
  check_subtask?: boolean;
  generate_task?: boolean;
  [key: string]: unknown;
}

export interface TaskCreated {
  task_id: number;
  [key: string]: unknown;
}

export interface Extension {
  name: string;
  module: string;
  version?: string;
}

export interface ExtensionDetail {
  name: string;
  state: string;
  active_version?: string;
  latest_installed_version?: string;
  reload_state?: string;
  pending_reload?: boolean;
  hot_reloadable?: boolean;
  loaded_at?: string;
  last_error?: string;
  routes?: unknown[];
  tools?: unknown[];
  absorbers?: unknown[];
  owned_runners?: string[];
  runners?: RunnerSummary[];
}

export interface RunnerSummary {
  name: string;
  runner_class: string;
  functions?: string[];
}

export interface FunctionDetail {
  name: string;
  runner: string;
  args?: unknown;
}

export interface Node {
  id: number;
  name?: string;
  active: boolean;
  status?: string;
  [key: string]: unknown;
}

export interface LlmInferenceRequest {
  messages: LlmMessage[];
  model?: string;
  provider?: string;
  system?: string;
  tools?: LlmToolDefinition[];
  stream?: boolean;
  conversation_id?: string;
  metadata?: Record<string, unknown>;
  tier?: 'local' | 'fleet' | 'auto';
}

export interface LlmMessage {
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  tool_call_id?: string;
}

export interface LlmToolDefinition {
  name: string;
  description: string;
  parameters?: Record<string, unknown>;
}

export interface LlmInferenceResponse {
  content: string | null;
  tool_calls?: LlmToolCall[] | null;
  stop_reason?: string;
  model?: string;
  input_tokens?: number;
  output_tokens?: number;
}

export interface LlmToolCall {
  id: string | null;
  name: string;
  arguments: Record<string, unknown>;
}

export interface LlmStreamDoneEvent {
  content: string;
  model?: string;
  conversation_id?: string;
  stop_reason?: string;
  input_tokens?: number;
  output_tokens?: number;
  cache_read_tokens?: number;
  cache_write_tokens?: number;
}

export interface LlmProviderStatus {
  provider: string;
  circuit: string;
  adjustment: number;
  healthy: boolean;
  offerings: number;
  models: string[];
  types: string[];
  instances: string[];
}

export interface LlmProvidersResponse {
  providers: LlmProviderStatus[];
  summary: {
    total: number;
    closed: number;
    open: number;
    half_open: number;
  };
}

export interface Stats {
  extensions: Record<string, unknown>;
  gaia: Record<string, unknown>;
  transport: Record<string, unknown>;
  cache: Record<string, unknown>;
  cache_local: Record<string, unknown>;
  llm: Record<string, unknown>;
  data: Record<string, unknown>;
  data_local: Record<string, unknown>;
  api: Record<string, unknown>;
}

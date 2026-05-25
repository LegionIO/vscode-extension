# Changelog

## [0.2.0] - 2026-05-24

### Added
- **LLM Inference**: `/api/llm/inference` support with SSE streaming and sync modes
- **Code Actions**: Right-click selection for explain, refactor, document, test, or custom prompts
- **Node Browser**: Tree view for cluster node registry (`/api/nodes`)
- **Task Detail View**: Markdown viewer with full task data including LLM metering breakdown
- **Delete Task**: Command to delete tasks via API
- **Connection Status**: Health, readiness, and LLM provider circuit-breaker status
- **System Stats**: Full `/api/stats` viewer (transport, cache, LLM, data, API)
- **Status Bar**: Connection indicator with LegionIO version
- **Auto-Refresh**: Configurable timer-based tree view polling
- **LLM Configuration**: Settings for default model, provider, and streaming preference

### Changed
- **API Client**: Fully rewritten to match LegionIO API v1.4.122+ envelope format (`{data, meta}`)
- **Types**: Complete TypeScript interfaces matching OpenAPI schemas (tasks, extensions, runners, functions, nodes, LLM)
- **Task Tree**: Shows task ID, status, function_id, metering info in tooltips
- **Extension Tree**: Three-level hierarchy (extension → runner → function) with direct invocation
- **Submit Task**: Uses `runner_class` + `function` fields per current API spec
- **Invoke Runner**: Three-level picker (extension → runner → function) matching `/api/extension_catalog` routes
- **Log Channel**: Upgraded to VS Code LogOutputChannel with severity levels
- **Extension manifest**: Added menus (context menu for selections, tree item actions), new commands, LLM settings

### Removed
- Old `/tasks` and `/extensions` endpoints (replaced by `/api/tasks` and `/api/extension_catalog`)
- Outdated type definitions that didn't match the real API

## [0.1.0] - 2026-03-21

### Added
- Initial scaffold: task tree, extension tree, log output channel
- Commands: submitTask, invokeRunner, refresh, openLogs
- Fetch-based LegionIO API client with configurable base URL and API key
- TypeScript interfaces for Task, Extension, Runner, HealthStatus
- Basic activation test

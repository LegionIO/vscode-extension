# vscode-extension: LegionIO VS Code Extension

**Repository Level 3 Documentation**
- **Parent**: `/Users/miverso2/rubymine/legion/CLAUDE.md`

## Purpose

VS Code extension providing IDE integration for LegionIO. Connects to a running LegionIO instance via the REST API and exposes task management, extension/runner/function browsing, LLM inference (streaming + sync), node monitoring, and system stats directly from VS Code.

**GitHub**: https://github.com/LegionIO/vscode-extension
**Version**: 0.2.0
**License**: MIT
**Language**: TypeScript

## Architecture

```
vscode-extension/
├── package.json          # Extension manifest, activation events, commands, configuration
├── tsconfig.json
├── src/
│   ├── extension.ts      # Activation entry point — wires client, providers, commands
│   ├── client.ts         # HTTP client for LegionIO REST API (typed, unwraps {data,meta})
│   ├── types.ts          # TypeScript interfaces matching OpenAPI schemas
│   ├── providers/
│   │   ├── taskTreeProvider.ts       # TreeDataProvider for task browser sidebar
│   │   ├── extensionTreeProvider.ts  # TreeDataProvider for extension/runner/function browser
│   │   ├── nodeTreeProvider.ts       # TreeDataProvider for node registry
│   │   └── logOutputChannel.ts       # LogOutputChannel wrapper
│   └── commands/
│       ├── submitTask.ts             # Submit task via runner_class + function selection
│       ├── invokeRunner.ts           # Invoke specific extension/runner/function
│       ├── refreshStatus.ts          # Refresh all tree views + health check
│       ├── llmInference.ts           # LLM inference (streaming SSE + sync, selection actions)
│       ├── viewStats.ts              # System stats viewer
│       ├── viewTaskDetail.ts         # Task detail with metering info
│       ├── cancelTask.ts             # Delete/cancel a task
│       └── connectStatus.ts          # Connection status + LLM provider health
├── resources/            # Icons and assets
└── test/                 # VS Code extension test runner
```

## Commands

| Command | ID | Description |
|---------|-----|-------------|
| Submit Task | `legionio.submitTask` | Select extension/runner/function, submit task via API |
| Invoke Runner | `legionio.invokeRunner` | Direct function invocation on extension catalog |
| Refresh | `legionio.refresh` | Refresh all tree views and check health |
| Open Logs | `legionio.openLogs` | Open LegionIO LogOutputChannel |
| LLM Inference | `legionio.llmInference` | Send prompt to /api/llm/inference (streaming) |
| LLM Inference on Selection | `legionio.llmInferenceSelection` | Run LLM on selected code (explain/refactor/document/test) |
| View Stats | `legionio.viewStats` | Show full system stats (/api/stats) |
| View Task Detail | `legionio.viewTaskDetail` | Show task detail with metering data |
| Cancel Task | `legionio.cancelTask` | Delete a task via API |
| Connection Status | `legionio.connectStatus` | Show health, readiness, and LLM provider status |

## Configuration

| Setting | Default | Description |
|---------|---------|-------------|
| `legionio.apiUrl` | `http://localhost:4567` | LegionIO REST API base URL |
| `legionio.apiKey` | `` | API key for authentication |
| `legionio.llm.defaultModel` | `` | Default LLM model for inference |
| `legionio.llm.defaultProvider` | `` | Default LLM provider |
| `legionio.llm.stream` | `true` | Use SSE streaming for inference |
| `legionio.autoRefresh` | `true` | Auto-refresh tree views on activation |
| `legionio.refreshInterval` | `30` | Auto-refresh interval in seconds (0 = disabled) |

## API Compatibility

All responses from LegionIO follow the envelope format:
- Success: `{ data: ..., meta: { timestamp, node } }`
- Collection: `{ data: [...], meta: { timestamp, node, total, limit, offset } }`
- Error: `{ error: { code, message }, meta: { timestamp, node } }`

The client unwraps `data` automatically. Matches LegionIO API v1.4.122+.

## Key Endpoints Used

- `GET /api/health` — health probe
- `GET /api/ready` — readiness with component status
- `GET /api/tasks` — task list (filterable by status)
- `GET /api/tasks/:id` — task detail with metering
- `POST /api/tasks` — submit task (runner_class + function)
- `DELETE /api/tasks/:id` — delete task
- `GET /api/extensions` — loaded extension summary
- `GET /api/extension_catalog/:name` — extension detail with runners
- `GET /api/extension_catalog/:name/runners` — runners for extension
- `GET /api/extension_catalog/:name/runners/:runner/functions` — functions list
- `POST /api/extension_catalog/:name/runners/:runner/functions/:fn/invoke` — invoke
- `GET /api/nodes` — node registry
- `POST /api/llm/inference` — LLM inference (sync or SSE streaming)
- `GET /api/llm/providers` — LLM provider health/circuit status
- `GET /api/stats` — full system stats

## Development

```bash
npm install
npm run compile
# Press F5 in VS Code to open Extension Development Host
```

---

**Maintained By**: Matthew Iverson (@Esity)

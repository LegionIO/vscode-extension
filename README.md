# LegionIO VS Code Extension

IDE integration for the [LegionIO](https://github.com/LegionIO) async job engine and AI platform.

## Features

- **Task Browser**: View running, queued, and completed tasks with metering data.
- **Extension Browser**: Browse loaded LEX extensions, runners, and functions with direct invocation.
- **Node Registry**: Monitor active cluster nodes.
- **LLM Inference**: Send prompts to LegionIO's LLM pipeline with SSE streaming support.
- **Code Actions**: Right-click selected code to explain, refactor, document, or test via LLM.
- **System Stats**: View transport, cache, LLM, and data subsystem health.
- **Connection Status**: Status bar indicator with health, readiness, and LLM provider circuit status.
- **Log Viewer**: Structured LogOutputChannel with severity levels.
- **Auto-Refresh**: Configurable polling interval for tree views.

## Requirements

A running LegionIO instance with the REST API enabled (default port 4567). API version 1.4.122+.

## Configuration

| Setting | Default | Description |
|---|---|---|
| `legionio.apiUrl` | `http://localhost:4567` | LegionIO API base URL |
| `legionio.apiKey` | `` | API key (Bearer token or X-API-Key) |
| `legionio.llm.defaultModel` | `` | Default LLM model for inference |
| `legionio.llm.defaultProvider` | `` | Default LLM provider (claude, openai, bedrock, gemini) |
| `legionio.llm.stream` | `true` | Use SSE streaming for inference |
| `legionio.autoRefresh` | `true` | Auto-refresh tree views |
| `legionio.refreshInterval` | `30` | Refresh interval in seconds (0 = disabled) |

## Commands

| Command | Description |
|---------|-------------|
| `LegionIO: Submit Task` | Select extension/runner/function and submit a task |
| `LegionIO: Invoke Runner` | Directly invoke a function on an extension runner |
| `LegionIO: LLM Inference` | Send a prompt to /api/llm/inference |
| `LegionIO: LLM Inference on Selection` | Run LLM on selected editor text |
| `LegionIO: View Stats` | Show full system stats |
| `LegionIO: View Task Detail` | Show task with metering breakdown |
| `LegionIO: Cancel Task` | Delete a task |
| `LegionIO: Connection Status` | Show health + provider circuit status |
| `LegionIO: Refresh` | Refresh all tree views |
| `LegionIO: Open Logs` | Open the LegionIO output channel |

## Usage

1. Install the extension.
2. Set `legionio.apiUrl` to point at your LegionIO instance.
3. Open the LegionIO panel in the Activity Bar.
4. Use the command palette (`Ctrl+Shift+P`) for any command above.
5. Right-click selected code for LLM actions (explain, refactor, document, test).

## Development

```bash
npm install
npm run compile
# Press F5 in VS Code to open an Extension Development Host
```

## License

MIT

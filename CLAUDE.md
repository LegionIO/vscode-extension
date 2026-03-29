# vscode-extension: LegionIO VS Code Extension

**Repository Level 3 Documentation**
- **Parent**: `/Users/miverso2/rubymine/legion/CLAUDE.md`

## Purpose

VS Code extension providing IDE integration for LegionIO. Connects to a running LegionIO instance via the REST API and exposes task management, extension browsing, log streaming, and runner invocation directly from VS Code.

**GitHub**: https://github.com/LegionIO/vscode-extension
**Version**: 0.1.0
**License**: MIT
**Language**: TypeScript

## Architecture

```
vscode-extension/
├── package.json          # Extension manifest, activation events, commands, configuration
├── tsconfig.json
├── src/
│   ├── extension.ts      # Activation entry point
│   ├── apiClient.ts      # HTTP client for LegionIO REST API
│   ├── taskProvider.ts   # TreeDataProvider for task browser sidebar
│   ├── extensionProvider.ts # TreeDataProvider for LEX extension browser
│   ├── logStream.ts      # Output channel for log streaming
│   └── commands.ts       # Command handlers (submit task, invoke runner, refresh, open logs)
├── resources/            # Icons and assets
└── test/                 # VS Code extension test runner
```

## Commands

| Command | ID | Description |
|---------|-----|-------------|
| Submit Task | `legionio.submitTask` | Quick-pick to submit a task via REST API |
| Invoke Runner | `legionio.invokeRunner` | Select extension + runner, supply JSON, execute |
| Refresh | `legionio.refresh` | Refresh task and extension tree views |
| Open Logs | `legionio.openLogs` | Open log stream Output Channel |

## Configuration

| Setting | Default | Description |
|---------|---------|-------------|
| `legionio.apiUrl` | `http://localhost:4567` | LegionIO REST API base URL |
| `legionio.apiKey` | `` | API key for authentication |

## Development

```bash
npm install
npm run compile
# Press F5 in VS Code to open Extension Development Host
```

---

**Maintained By**: Matthew Iverson (@Esity)

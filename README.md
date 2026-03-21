# LegionIO VS Code Extension

IDE integration for the [LegionIO](https://github.com/LegionIO) async job engine.

## Features

- **Task Browser**: View running, queued, and completed tasks in the sidebar.
- **Extension Browser**: Browse loaded LEX extensions and their runners.
- **Log Viewer**: Stream LegionIO logs to a dedicated Output Channel.
- **Submit Task**: Quick-pick workflow to submit a task via the REST API.
- **Invoke Runner**: Select an extension and runner, supply JSON params, execute inline.

## Requirements

A running LegionIO instance with the REST API enabled (default port 4567).

## Configuration

| Setting | Default | Description |
|---|---|---|
| `legionio.apiUrl` | `http://localhost:4567` | LegionIO API base URL |
| `legionio.apiKey` | `` | API key for authentication |

## Usage

1. Install the extension.
2. Set `legionio.apiUrl` to point at your LegionIO instance.
3. Open the LegionIO panel in the Activity Bar.
4. Use the command palette (`Ctrl+Shift+P`) for `LegionIO: Submit Task`, `LegionIO: Invoke Runner`, `LegionIO: Refresh`, and `LegionIO: Open Logs`.

## Development

```bash
npm install
npm run compile
# Press F5 in VS Code to open an Extension Development Host
```

## License

MIT

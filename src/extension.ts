import * as vscode from 'vscode';
import { LegionClient } from './client';
import { TaskTreeProvider } from './providers/taskTreeProvider';
import { ExtensionTreeProvider } from './providers/extensionTreeProvider';
import { NodeTreeProvider } from './providers/nodeTreeProvider';
import { LegionLogChannel } from './providers/logOutputChannel';
import { submitTask } from './commands/submitTask';
import { invokeRunner } from './commands/invokeRunner';
import { refreshStatus } from './commands/refreshStatus';
import { llmInference, llmInferenceSelection } from './commands/llmInference';
import { viewStats } from './commands/viewStats';
import { viewTaskDetail } from './commands/viewTaskDetail';
import { cancelTask } from './commands/cancelTask';
import { connectStatus } from './commands/connectStatus';

export function activate(context: vscode.ExtensionContext): void {
  const client = new LegionClient();
  const logger = new LegionLogChannel();
  const taskProvider = new TaskTreeProvider(client);
  const extProvider = new ExtensionTreeProvider(client);
  const nodeProvider = new NodeTreeProvider(client);

  context.subscriptions.push(
    logger,
    vscode.window.registerTreeDataProvider('legionTasks', taskProvider),
    vscode.window.registerTreeDataProvider('legionExtensions', extProvider),
    vscode.window.registerTreeDataProvider('legionNodes', nodeProvider),

    vscode.commands.registerCommand('legionio.submitTask', () =>
      submitTask(client, logger),
    ),

    vscode.commands.registerCommand(
      'legionio.invokeRunner',
      (extensionName?: string, runnerName?: string, functionName?: string) =>
        invokeRunner(client, logger, extensionName, runnerName, functionName),
    ),

    vscode.commands.registerCommand('legionio.refresh', () =>
      refreshStatus(client, taskProvider, extProvider, nodeProvider, logger),
    ),

    vscode.commands.registerCommand('legionio.openLogs', () => logger.show()),

    vscode.commands.registerCommand('legionio.llmInference', () =>
      llmInference(client, logger),
    ),

    vscode.commands.registerCommand('legionio.llmInferenceSelection', () =>
      llmInferenceSelection(client, logger),
    ),

    vscode.commands.registerCommand('legionio.viewStats', () =>
      viewStats(client, logger),
    ),

    vscode.commands.registerCommand('legionio.viewTaskDetail', (item) =>
      viewTaskDetail(client, logger, item),
    ),

    vscode.commands.registerCommand('legionio.cancelTask', (item) =>
      cancelTask(client, logger, taskProvider, item),
    ),

    vscode.commands.registerCommand('legionio.connectStatus', () =>
      connectStatus(client, logger),
    ),
  );

  // Auto-refresh timer
  const config = vscode.workspace.getConfiguration('legionio');
  const interval = config.get<number>('refreshInterval') ?? 30;
  if (interval > 0) {
    const timer = setInterval(() => {
      taskProvider.refresh();
      extProvider.refresh();
      nodeProvider.refresh();
    }, interval * 1000);
    context.subscriptions.push({ dispose: () => clearInterval(timer) });
  }

  // Status bar connection indicator
  const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 0);
  statusBar.command = 'legionio.connectStatus';
  statusBar.text = '$(pulse) LegionIO';
  statusBar.tooltip = 'LegionIO: click for connection status';
  statusBar.show();
  context.subscriptions.push(statusBar);

  // Initial health check to update status bar
  client.getHealth().then(
    (h) => {
      statusBar.text = `$(pass) LegionIO v${h.version ?? '?'}`;
      statusBar.tooltip = `LegionIO: ${h.status}`;
    },
    () => {
      statusBar.text = '$(error) LegionIO';
      statusBar.tooltip = 'LegionIO: API unreachable';
    },
  );

  logger.info('LegionIO extension activated');
}

export function deactivate(): void {
  // disposables registered via context.subscriptions are cleaned up automatically
}

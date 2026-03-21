import * as vscode from 'vscode';
import { LegionClient } from './client';
import { TaskTreeProvider } from './providers/taskTreeProvider';
import { ExtensionTreeProvider } from './providers/extensionTreeProvider';
import { LegionLogChannel } from './providers/logOutputChannel';
import { submitTask } from './commands/submitTask';
import { invokeRunner } from './commands/invokeRunner';
import { refreshStatus } from './commands/refreshStatus';

export function activate(context: vscode.ExtensionContext): void {
  const client = new LegionClient();
  const logger = new LegionLogChannel();
  const taskProvider = new TaskTreeProvider(client);
  const extProvider = new ExtensionTreeProvider(client);

  context.subscriptions.push(
    logger,
    vscode.window.registerTreeDataProvider('legionTasks', taskProvider),
    vscode.window.registerTreeDataProvider('legionExtensions', extProvider),

    vscode.commands.registerCommand('legionio.submitTask', () =>
      submitTask(client, logger),
    ),

    vscode.commands.registerCommand(
      'legionio.invokeRunner',
      (extensionName?: string, runnerName?: string) =>
        invokeRunner(client, logger, extensionName, runnerName),
    ),

    vscode.commands.registerCommand('legionio.refresh', () =>
      refreshStatus(client, taskProvider, extProvider, logger),
    ),

    vscode.commands.registerCommand('legionio.openLogs', () => logger.show()),
  );

  logger.info('LegionIO extension activated');
}

export function deactivate(): void {
  // disposables registered via context.subscriptions are cleaned up automatically
}

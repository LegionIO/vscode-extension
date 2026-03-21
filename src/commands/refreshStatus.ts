import * as vscode from 'vscode';
import type { LegionClient } from '../client';
import type { TaskTreeProvider } from '../providers/taskTreeProvider';
import type { ExtensionTreeProvider } from '../providers/extensionTreeProvider';
import type { LegionLogChannel } from '../providers/logOutputChannel';

export async function refreshStatus(
  client: LegionClient,
  taskProvider: TaskTreeProvider,
  extProvider: ExtensionTreeProvider,
  logger: LegionLogChannel,
): Promise<void> {
  try {
    const health = await client.getHealth();
    logger.info(`refresh: api status=${health.status} version=${health.version ?? 'unknown'}`);
  } catch (err) {
    logger.warn(`refresh: health check failed — ${String(err)}`);
    vscode.window.showWarningMessage(`LegionIO: API unreachable — ${String(err)}`);
  }

  taskProvider.refresh();
  extProvider.refresh();
}

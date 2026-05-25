import * as vscode from 'vscode';
import type { LegionClient } from '../client';
import type { LegionLogChannel } from '../providers/logOutputChannel';
import type { TaskTreeProvider, TaskItem } from '../providers/taskTreeProvider';

export async function cancelTask(
  client: LegionClient,
  logger: LegionLogChannel,
  taskProvider: TaskTreeProvider,
  item?: TaskItem,
): Promise<void> {
  let taskId: number;

  if (item) {
    taskId = item.task.id;
  } else {
    const input = await vscode.window.showInputBox({
      title: 'Task ID to Delete',
      placeHolder: 'Enter the task ID',
    });
    if (!input) return;
    taskId = parseInt(input, 10);
    if (isNaN(taskId)) {
      vscode.window.showErrorMessage('LegionIO: invalid task ID.');
      return;
    }
  }

  const confirm = await vscode.window.showWarningMessage(
    `Delete task #${taskId}?`,
    { modal: true },
    'Delete',
  );
  if (confirm !== 'Delete') return;

  try {
    await client.deleteTask(taskId);
    logger.info(`deleted task #${taskId}`);
    vscode.window.showInformationMessage(`LegionIO: task #${taskId} deleted`);
    taskProvider.refresh();
  } catch (err) {
    logger.error(`cancelTask failed: ${String(err)}`);
    vscode.window.showErrorMessage(`LegionIO: failed to delete task — ${String(err)}`);
  }
}

import * as vscode from 'vscode';
import type { LegionClient } from '../client';
import type { LegionLogChannel } from '../providers/logOutputChannel';
import type { TaskItem } from '../providers/taskTreeProvider';

export async function viewTaskDetail(
  client: LegionClient,
  logger: LegionLogChannel,
  item?: TaskItem,
): Promise<void> {
  let taskId: number;

  if (item) {
    taskId = item.task.id;
  } else {
    const input = await vscode.window.showInputBox({
      title: 'Task ID',
      placeHolder: 'Enter the task ID to view',
    });
    if (!input) return;
    taskId = parseInt(input, 10);
    if (isNaN(taskId)) {
      vscode.window.showErrorMessage('LegionIO: invalid task ID.');
      return;
    }
  }

  try {
    const task = await vscode.window.withProgress(
      { location: vscode.ProgressLocation.Notification, title: `LegionIO: Loading task #${taskId}...` },
      () => client.getTask(taskId),
    );

    const lines: string[] = [
      `# Task #${task.id}\n`,
      `| Field | Value |`,
      `|-------|-------|`,
      `| Status | \`${task.status}\` |`,
      `| Function ID | ${task.function_id} |`,
      `| Worker | ${task.worker_id ?? 'N/A'} |`,
      `| Created | ${task.created_at} |`,
      `| Updated | ${task.updated_at} |`,
    ];

    if (task.metering) {
      lines.push('', '## Metering', '');
      lines.push(`| Metric | Value |`);
      lines.push(`|--------|-------|`);
      lines.push(`| Total Tokens | ${task.metering.total_tokens} |`);
      lines.push(`| Input Tokens | ${task.metering.input_tokens} |`);
      lines.push(`| Output Tokens | ${task.metering.output_tokens} |`);
      lines.push(`| Thinking Tokens | ${task.metering.thinking_tokens} |`);
      lines.push(`| Total Calls | ${task.metering.total_calls} |`);
      lines.push(`| Avg Latency | ${task.metering.avg_latency_ms}ms |`);
      lines.push(`| Providers | ${task.metering.provider.join(', ')} |`);
      lines.push(`| Models | ${task.metering.model.join(', ')} |`);
    }

    if (task.payload) {
      lines.push('', '## Payload', '', '```json', JSON.stringify(task.payload, null, 2), '```');
    }

    const doc = await vscode.workspace.openTextDocument({
      content: lines.join('\n'),
      language: 'markdown',
    });
    await vscode.window.showTextDocument(doc, { preview: true });

    logger.info(`viewed task #${taskId}`);
  } catch (err) {
    logger.error(`viewTaskDetail failed: ${String(err)}`);
    vscode.window.showErrorMessage(`LegionIO: failed to load task — ${String(err)}`);
  }
}

import * as vscode from 'vscode';
import type { LegionClient } from '../client';
import type { LegionLogChannel } from '../providers/logOutputChannel';

export async function viewStats(client: LegionClient, logger: LegionLogChannel): Promise<void> {
  try {
    const stats = await vscode.window.withProgress(
      { location: vscode.ProgressLocation.Notification, title: 'LegionIO: Fetching stats...' },
      () => client.getStats(),
    );

    const content = formatStats(stats);
    const doc = await vscode.workspace.openTextDocument({ content, language: 'markdown' });
    await vscode.window.showTextDocument(doc, { preview: true });

    logger.info('stats retrieved');
  } catch (err) {
    logger.error(`viewStats failed: ${String(err)}`);
    vscode.window.showErrorMessage(`LegionIO: failed to get stats — ${String(err)}`);
  }
}

function formatStats(stats: Record<string, unknown>): string {
  const lines: string[] = ['# LegionIO Stats\n'];

  for (const [section, data] of Object.entries(stats)) {
    lines.push(`## ${section}\n`);
    if (data && typeof data === 'object') {
      for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
        lines.push(`- **${key}**: ${JSON.stringify(value)}`);
      }
    } else {
      lines.push(`${JSON.stringify(data)}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

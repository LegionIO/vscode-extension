import * as vscode from 'vscode';
import type { LegionClient } from '../client';
import type { LegionLogChannel } from '../providers/logOutputChannel';

export async function connectStatus(client: LegionClient, logger: LegionLogChannel): Promise<void> {
  try {
    const [health, ready] = await Promise.allSettled([
      client.getHealth(),
      client.getReady(),
    ]);

    const lines: string[] = ['# LegionIO Connection Status\n'];

    if (health.status === 'fulfilled') {
      lines.push(`## Health: ${health.value.status}`);
      if (health.value.version) {
        lines.push(`- Version: ${health.value.version}`);
      }
    } else {
      lines.push(`## Health: UNREACHABLE`);
      lines.push(`- Error: ${health.reason}`);
    }

    lines.push('');

    if (ready.status === 'fulfilled') {
      lines.push(`## Ready: ${ready.value.ready ? 'YES' : 'NO'}\n`);
      lines.push('| Component | Status |');
      lines.push('|-----------|--------|');
      for (const [component, status] of Object.entries(ready.value.components)) {
        lines.push(`| ${component} | ${status ? 'ready' : 'not ready'} |`);
      }
    } else {
      lines.push('## Ready: UNKNOWN');
    }

    lines.push('');

    try {
      const providers = await client.getLlmProviders();
      lines.push('## LLM Providers\n');
      lines.push(`Total: ${providers.summary.total} | Closed: ${providers.summary.closed} | Open: ${providers.summary.open} | Half-Open: ${providers.summary.half_open}\n`);
      lines.push('| Provider | Circuit | Healthy | Models |');
      lines.push('|----------|---------|---------|--------|');
      for (const p of providers.providers) {
        lines.push(`| ${p.provider} | ${p.circuit} | ${p.healthy} | ${p.models.join(', ')} |`);
      }
    } catch {
      lines.push('## LLM Providers: unavailable');
    }

    const doc = await vscode.workspace.openTextDocument({
      content: lines.join('\n'),
      language: 'markdown',
    });
    await vscode.window.showTextDocument(doc, { preview: true });

    logger.info('connection status checked');
  } catch (err) {
    logger.error(`connectStatus failed: ${String(err)}`);
    vscode.window.showErrorMessage(`LegionIO: connection check failed — ${String(err)}`);
  }
}

import * as vscode from 'vscode';
import type { LegionClient } from '../client';
import type { LegionLogChannel } from '../providers/logOutputChannel';
import type { Extension } from '../types';

export async function submitTask(client: LegionClient, logger: LegionLogChannel): Promise<void> {
  let extensions: Extension[];

  try {
    extensions = await client.getExtensions();
  } catch (err) {
    vscode.window.showErrorMessage(`LegionIO: could not fetch extensions — ${String(err)}`);
    return;
  }

  if (extensions.length === 0) {
    vscode.window.showWarningMessage('LegionIO: no extensions available.');
    return;
  }

  const extPick = await vscode.window.showQuickPick(
    extensions.map((e) => ({ label: e.name, description: `v${e.version}`, ext: e })),
    { title: 'LegionIO: Select Extension', placeHolder: 'Extension name' },
  );
  if (!extPick) {
    return;
  }

  const runners = extPick.ext.runners;
  if (runners.length === 0) {
    vscode.window.showWarningMessage(`LegionIO: ${extPick.ext.name} has no runners.`);
    return;
  }

  const runnerPick = await vscode.window.showQuickPick(
    runners.map((r) => ({ label: r.name, description: r.description ?? '', runner: r })),
    { title: 'LegionIO: Select Runner', placeHolder: 'Runner name' },
  );
  if (!runnerPick) {
    return;
  }

  const paramsInput = await vscode.window.showInputBox({
    title: 'LegionIO: Task Params (JSON)',
    placeHolder: '{}',
    value: '{}',
    validateInput: (v) => {
      try {
        JSON.parse(v);
        return null;
      } catch {
        return 'Must be valid JSON';
      }
    },
  });
  if (paramsInput === undefined) {
    return;
  }

  const params = JSON.parse(paramsInput) as Record<string, unknown>;

  try {
    const task = await client.submitTask({
      extension: extPick.ext.name,
      runner: runnerPick.runner.name,
      params,
    });
    logger.info(`task submitted: #${task.id} ${extPick.ext.name}/${runnerPick.runner.name}`);
    vscode.window.showInformationMessage(`LegionIO: task #${task.id} submitted (${task.status})`);
  } catch (err) {
    logger.error(`submitTask failed: ${String(err)}`);
    vscode.window.showErrorMessage(`LegionIO: submit failed — ${String(err)}`);
  }
}

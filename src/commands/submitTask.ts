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
    vscode.window.showWarningMessage('LegionIO: no extensions loaded.');
    return;
  }

  const extPick = await vscode.window.showQuickPick(
    extensions.map((e) => ({ label: e.name, description: e.version ?? '', ext: e })),
    { title: 'Select Extension', placeHolder: 'Extension name' },
  );
  if (!extPick) return;

  let runners;
  try {
    runners = await client.getRunners(extPick.ext.name);
  } catch (err) {
    vscode.window.showErrorMessage(`LegionIO: could not fetch runners — ${String(err)}`);
    return;
  }

  if (runners.length === 0) {
    vscode.window.showWarningMessage(`LegionIO: ${extPick.ext.name} has no runners.`);
    return;
  }

  const runnerPick = await vscode.window.showQuickPick(
    runners.map((r) => ({ label: r.name, description: r.runner_class, runner: r })),
    { title: 'Select Runner', placeHolder: 'Runner name' },
  );
  if (!runnerPick) return;

  const functions = runnerPick.runner.functions ?? [];
  let functionName: string;

  if (functions.length === 0) {
    const fn = await vscode.window.showInputBox({
      title: 'Function Name',
      placeHolder: 'e.g. get, process, run',
    });
    if (!fn) return;
    functionName = fn;
  } else {
    const funcPick = await vscode.window.showQuickPick(
      functions.map((f) => ({ label: f })),
      { title: 'Select Function', placeHolder: 'Function name' },
    );
    if (!funcPick) return;
    functionName = funcPick.label;
  }

  const paramsInput = await vscode.window.showInputBox({
    title: 'Task Payload (JSON)',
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
  if (paramsInput === undefined) return;

  const payload = JSON.parse(paramsInput) as Record<string, unknown>;

  try {
    const result = await client.submitTask({
      runner_class: runnerPick.runner.runner_class,
      function: functionName,
      ...payload,
    });
    logger.info(`task submitted: #${result.task_id} via ${runnerPick.runner.runner_class}#${functionName}`);
    vscode.window.showInformationMessage(`LegionIO: task #${result.task_id} created`);
  } catch (err) {
    logger.error(`submitTask failed: ${String(err)}`);
    vscode.window.showErrorMessage(`LegionIO: submit failed — ${String(err)}`);
  }
}

import * as vscode from 'vscode';
import type { LegionClient } from '../client';
import type { LegionLogChannel } from '../providers/logOutputChannel';
import type { Extension } from '../types';

export async function invokeRunner(
  client: LegionClient,
  logger: LegionLogChannel,
  preselectedExtension?: string,
  preselectedRunner?: string,
  preselectedFunction?: string,
): Promise<void> {
  let extensions: Extension[];
  try {
    extensions = await client.getExtensions();
  } catch (err) {
    vscode.window.showErrorMessage(`LegionIO: could not fetch extensions — ${String(err)}`);
    return;
  }

  let extensionName: string;
  if (preselectedExtension) {
    extensionName = preselectedExtension;
  } else {
    if (extensions.length === 0) {
      vscode.window.showWarningMessage('LegionIO: no extensions available.');
      return;
    }
    const extPick = await vscode.window.showQuickPick(
      extensions.map((e) => ({ label: e.name, description: e.version ?? '' })),
      { title: 'Select Extension', placeHolder: 'Extension name' },
    );
    if (!extPick) return;
    extensionName = extPick.label;
  }

  let runnerName: string;
  if (preselectedRunner) {
    runnerName = preselectedRunner;
  } else {
    let runners;
    try {
      runners = await client.getRunners(extensionName);
    } catch (err) {
      vscode.window.showErrorMessage(`LegionIO: could not fetch runners — ${String(err)}`);
      return;
    }
    if (runners.length === 0) {
      vscode.window.showWarningMessage(`LegionIO: ${extensionName} has no runners.`);
      return;
    }
    const runnerPick = await vscode.window.showQuickPick(
      runners.map((r) => ({ label: r.name, description: r.runner_class })),
      { title: 'Select Runner', placeHolder: 'Runner name' },
    );
    if (!runnerPick) return;
    runnerName = runnerPick.label;
  }

  let functionName: string;
  if (preselectedFunction) {
    functionName = preselectedFunction;
  } else {
    let functions;
    try {
      functions = await client.getFunctions(extensionName, runnerName);
    } catch (err) {
      vscode.window.showErrorMessage(`LegionIO: could not fetch functions — ${String(err)}`);
      return;
    }
    if (functions.length === 0) {
      const fn = await vscode.window.showInputBox({
        title: 'Function Name',
        placeHolder: 'e.g. get, process, run',
      });
      if (!fn) return;
      functionName = fn;
    } else {
      const funcPick = await vscode.window.showQuickPick(
        functions.map((f) => ({ label: f.name })),
        { title: 'Select Function', placeHolder: 'Function name' },
      );
      if (!funcPick) return;
      functionName = funcPick.label;
    }
  }

  const paramsInput = await vscode.window.showInputBox({
    title: `Params for ${extensionName}/${runnerName}#${functionName} (JSON)`,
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
    const result = await client.invokeFunction(extensionName, runnerName, functionName, payload);
    logger.info(`invoked: ${extensionName}/${runnerName}#${functionName} → task #${result.task_id}`);
    vscode.window.showInformationMessage(
      `LegionIO: ${extensionName}/${runnerName}#${functionName} → task #${result.task_id}`,
    );
  } catch (err) {
    logger.error(`invokeRunner failed (${extensionName}/${runnerName}#${functionName}): ${String(err)}`);
    vscode.window.showErrorMessage(`LegionIO: invoke failed — ${String(err)}`);
  }
}

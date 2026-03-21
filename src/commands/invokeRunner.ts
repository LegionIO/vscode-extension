import * as vscode from 'vscode';
import type { LegionClient } from '../client';
import type { LegionLogChannel } from '../providers/logOutputChannel';
import type { Extension } from '../types';

export async function invokeRunner(
  client: LegionClient,
  logger: LegionLogChannel,
  preselectedExtension?: string,
  preselectedRunner?: string,
): Promise<void> {
  let extensions: Extension[];

  try {
    extensions = await client.getExtensions();
  } catch (err) {
    vscode.window.showErrorMessage(`LegionIO: could not fetch extensions — ${String(err)}`);
    return;
  }

  let chosenExtension: Extension | undefined;
  let chosenRunner: string | undefined;

  if (preselectedExtension) {
    chosenExtension = extensions.find((e) => e.name === preselectedExtension);
    chosenRunner = preselectedRunner;
  }

  if (!chosenExtension) {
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
    chosenExtension = extPick.ext;
  }

  if (!chosenRunner) {
    const runners = chosenExtension.runners;
    if (runners.length === 0) {
      vscode.window.showWarningMessage(`LegionIO: ${chosenExtension.name} has no runners.`);
      return;
    }

    const runnerPick = await vscode.window.showQuickPick(
      runners.map((r) => ({ label: r.name, description: r.description ?? '' })),
      { title: 'LegionIO: Select Runner', placeHolder: 'Runner name' },
    );
    if (!runnerPick) {
      return;
    }
    chosenRunner = runnerPick.label;
  }

  const paramsInput = await vscode.window.showInputBox({
    title: `LegionIO: Params for ${chosenExtension.name}/${chosenRunner} (JSON)`,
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
  const extName = chosenExtension.name;
  const runnerName = chosenRunner;

  try {
    const result = await client.invokeRunner({ extension: extName, runner: runnerName, params });
    logger.info(`runner invoked: ${extName}/${runnerName} → ${JSON.stringify(result)}`);
    vscode.window.showInformationMessage(
      `LegionIO: ${extName}/${runnerName} invoked. Check the LegionIO output channel for results.`,
    );
  } catch (err) {
    logger.error(`invokeRunner failed (${extName}/${runnerName}): ${String(err)}`);
    vscode.window.showErrorMessage(`LegionIO: invoke failed — ${String(err)}`);
  }
}

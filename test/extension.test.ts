import * as assert from 'assert';
import * as vscode from 'vscode';

suite('LegionIO Extension', () => {
  test('extension is present', () => {
    const ext = vscode.extensions.getExtension('legionio.legionio');
    assert.ok(ext, 'Extension should be registered');
  });

  test('activates without error', async () => {
    const ext = vscode.extensions.getExtension('legionio.legionio');
    if (ext && !ext.isActive) {
      await ext.activate();
    }
    assert.ok(ext?.isActive ?? false, 'Extension should be active');
  });

  test('commands are registered', async () => {
    const commands = await vscode.commands.getCommands(true);
    const expected = [
      'legionio.submitTask',
      'legionio.invokeRunner',
      'legionio.refresh',
      'legionio.openLogs',
      'legionio.llmInference',
      'legionio.llmInferenceSelection',
      'legionio.viewStats',
      'legionio.viewTaskDetail',
      'legionio.cancelTask',
      'legionio.connectStatus',
    ];
    for (const cmd of expected) {
      assert.ok(commands.includes(cmd), `Command ${cmd} should be registered`);
    }
  });
});

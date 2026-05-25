import * as vscode from 'vscode';
import type { LegionClient } from '../client';
import type { LegionLogChannel } from '../providers/logOutputChannel';
import type { LlmMessage } from '../types';

export async function llmInference(
  client: LegionClient,
  logger: LegionLogChannel,
  prefillMessage?: string,
): Promise<void> {
  const config = vscode.workspace.getConfiguration('legionio');
  const defaultModel = config.get<string>('llm.defaultModel') || undefined;
  const defaultProvider = config.get<string>('llm.defaultProvider') || undefined;
  const useStream = config.get<boolean>('llm.stream') ?? true;

  const message = prefillMessage ?? await vscode.window.showInputBox({
    title: 'LegionIO LLM Inference',
    placeHolder: 'Enter your prompt...',
    prompt: 'Message to send to the LLM via LegionIO',
  });
  if (!message) return;

  const messages: LlmMessage[] = [{ role: 'user', content: message }];

  if (useStream) {
    await streamInference(client, logger, messages, defaultModel, defaultProvider);
  } else {
    await syncInference(client, logger, messages, defaultModel, defaultProvider);
  }
}

export async function llmInferenceSelection(
  client: LegionClient,
  logger: LegionLogChannel,
): Promise<void> {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showWarningMessage('LegionIO: no active editor.');
    return;
  }

  const selection = editor.document.getText(editor.selection);
  if (!selection) {
    vscode.window.showWarningMessage('LegionIO: no text selected.');
    return;
  }

  const action = await vscode.window.showQuickPick(
    [
      { label: 'Explain', description: 'Explain the selected code' },
      { label: 'Refactor', description: 'Suggest a refactored version' },
      { label: 'Document', description: 'Generate documentation' },
      { label: 'Test', description: 'Generate tests for the code' },
      { label: 'Custom', description: 'Enter a custom prompt' },
    ],
    { title: 'What should LegionIO do with this selection?' },
  );
  if (!action) return;

  let prompt: string;
  if (action.label === 'Custom') {
    const custom = await vscode.window.showInputBox({
      title: 'Custom Prompt',
      placeHolder: 'What should the LLM do with this code?',
    });
    if (!custom) return;
    prompt = `${custom}\n\n\`\`\`\n${selection}\n\`\`\``;
  } else {
    const lang = editor.document.languageId;
    prompt = `${action.label} the following ${lang} code:\n\n\`\`\`${lang}\n${selection}\n\`\`\``;
  }

  await llmInference(client, logger, prompt);
}

async function streamInference(
  client: LegionClient,
  logger: LegionLogChannel,
  messages: LlmMessage[],
  model?: string,
  provider?: string,
): Promise<void> {
  const doc = await vscode.workspace.openTextDocument({ content: '', language: 'markdown' });
  const editor = await vscode.window.showTextDocument(doc, { preview: true, viewColumn: vscode.ViewColumn.Beside });

  let fullText = '';

  try {
    await client.llmInferenceStream(
      { messages, model, provider, stream: true },
      (delta) => {
        fullText += delta;
        const edit = new vscode.WorkspaceEdit();
        const endPos = doc.positionAt(doc.getText().length);
        edit.insert(doc.uri, endPos, delta);
        vscode.workspace.applyEdit(edit);
      },
      (toolCall) => {
        logger.info(`tool-call: ${toolCall.toolName} (${toolCall.toolCallId})`);
      },
      (done) => {
        const model = done.model as string | undefined;
        const inputTokens = done.input_tokens as number | undefined;
        const outputTokens = done.output_tokens as number | undefined;
        logger.info(
          `inference complete: model=${model ?? 'unknown'} tokens_in=${inputTokens ?? '?'} tokens_out=${outputTokens ?? '?'}`,
        );
      },
    );
  } catch (err) {
    logger.error(`LLM inference stream failed: ${String(err)}`);
    vscode.window.showErrorMessage(`LegionIO: inference failed — ${String(err)}`);
  }

  // Put final cursor at end
  const endPos = editor.document.positionAt(fullText.length);
  editor.selection = new vscode.Selection(endPos, endPos);
}

async function syncInference(
  client: LegionClient,
  logger: LegionLogChannel,
  messages: LlmMessage[],
  model?: string,
  provider?: string,
): Promise<void> {
  try {
    const result = await vscode.window.withProgress(
      { location: vscode.ProgressLocation.Notification, title: 'LegionIO: Running inference...' },
      () => client.llmInference({ messages, model, provider }),
    );

    const doc = await vscode.workspace.openTextDocument({
      content: result.content ?? '',
      language: 'markdown',
    });
    await vscode.window.showTextDocument(doc, { preview: true, viewColumn: vscode.ViewColumn.Beside });

    logger.info(
      `inference complete: model=${result.model ?? 'unknown'} tokens_in=${result.input_tokens ?? '?'} tokens_out=${result.output_tokens ?? '?'}`,
    );

    if (result.tool_calls && result.tool_calls.length > 0) {
      logger.info(`tool calls returned: ${result.tool_calls.map((tc) => tc.name).join(', ')}`);
    }
  } catch (err) {
    logger.error(`LLM inference failed: ${String(err)}`);
    vscode.window.showErrorMessage(`LegionIO: inference failed — ${String(err)}`);
  }
}

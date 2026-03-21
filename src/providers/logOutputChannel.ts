import * as vscode from 'vscode';

export class LegionLogChannel {
  private readonly channel: vscode.OutputChannel;

  constructor() {
    this.channel = vscode.window.createOutputChannel('LegionIO');
  }

  show(): void {
    this.channel.show(true);
  }

  log(message: string): void {
    const ts = new Date().toISOString();
    this.channel.appendLine(`[${ts}] ${message}`);
  }

  info(message: string): void {
    this.log(`INFO  ${message}`);
  }

  warn(message: string): void {
    this.log(`WARN  ${message}`);
  }

  error(message: string): void {
    this.log(`ERROR ${message}`);
  }

  dispose(): void {
    this.channel.dispose();
  }
}

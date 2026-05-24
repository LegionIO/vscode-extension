import * as vscode from 'vscode';

export class LegionLogChannel {
  private readonly channel: vscode.LogOutputChannel;

  constructor() {
    this.channel = vscode.window.createOutputChannel('LegionIO', { log: true });
  }

  show(): void {
    this.channel.show(true);
  }

  info(message: string): void {
    this.channel.info(message);
  }

  warn(message: string): void {
    this.channel.warn(message);
  }

  error(message: string): void {
    this.channel.error(message);
  }

  debug(message: string): void {
    this.channel.debug(message);
  }

  dispose(): void {
    this.channel.dispose();
  }
}

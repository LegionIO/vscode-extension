import * as vscode from 'vscode';
import type { LegionClient } from '../client';
import type { Task } from '../types';

const STATUS_ICONS: Record<Task['status'], vscode.ThemeIcon> = {
  queued: new vscode.ThemeIcon('circle-outline'),
  running: new vscode.ThemeIcon('sync~spin'),
  complete: new vscode.ThemeIcon('pass'),
  failed: new vscode.ThemeIcon('error'),
  canceled: new vscode.ThemeIcon('circle-slash'),
};

class TaskItem extends vscode.TreeItem {
  constructor(readonly task: Task) {
    super(`#${task.id} — ${task.extension}/${task.runner}`, vscode.TreeItemCollapsibleState.None);
    this.description = task.status;
    this.iconPath = STATUS_ICONS[task.status] ?? new vscode.ThemeIcon('circle-outline');
    this.tooltip = [
      `ID: ${task.id}`,
      `Status: ${task.status}`,
      `Extension: ${task.extension}`,
      `Runner: ${task.runner}`,
      `Created: ${task.created_at}`,
      task.error ? `Error: ${task.error}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    this.contextValue = 'task';
  }
}

export class TaskTreeProvider implements vscode.TreeDataProvider<TaskItem> {
  private readonly _onDidChangeTreeData = new vscode.EventEmitter<TaskItem | undefined | void>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  private tasks: Task[] = [];

  constructor(private readonly client: LegionClient) {}

  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: TaskItem): vscode.TreeItem {
    return element;
  }

  async getChildren(): Promise<TaskItem[]> {
    try {
      this.tasks = await this.client.getTasks();
    } catch (err) {
      vscode.window.showErrorMessage(`LegionIO: failed to load tasks — ${String(err)}`);
      this.tasks = [];
    }
    return this.tasks.map((t) => new TaskItem(t));
  }
}

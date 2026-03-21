import * as vscode from 'vscode';
import type { LegionClient } from '../client';
import type { Extension, Runner } from '../types';

class RunnerItem extends vscode.TreeItem {
  constructor(
    readonly extensionName: string,
    readonly runner: Runner,
  ) {
    super(runner.name, vscode.TreeItemCollapsibleState.None);
    this.description = runner.description ?? '';
    this.iconPath = new vscode.ThemeIcon('run');
    this.tooltip = runner.description
      ? `${extensionName}/${runner.name}\n${runner.description}`
      : `${extensionName}/${runner.name}`;
    this.contextValue = 'runner';
    this.command = {
      command: 'legionio.invokeRunner',
      title: 'Invoke Runner',
      arguments: [extensionName, runner.name],
    };
  }
}

class ExtensionItem extends vscode.TreeItem {
  constructor(readonly ext: Extension) {
    super(ext.name, vscode.TreeItemCollapsibleState.Collapsed);
    this.description = ext.version;
    this.iconPath = new vscode.ThemeIcon('extensions');
    this.tooltip = ext.description
      ? `${ext.name} v${ext.version}\n${ext.description}`
      : `${ext.name} v${ext.version}`;
    this.contextValue = 'extension';
  }
}

type ExtTreeNode = ExtensionItem | RunnerItem;

export class ExtensionTreeProvider implements vscode.TreeDataProvider<ExtTreeNode> {
  private readonly _onDidChangeTreeData = new vscode.EventEmitter<ExtTreeNode | undefined | void>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  private extensions: Extension[] = [];

  constructor(private readonly client: LegionClient) {}

  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: ExtTreeNode): vscode.TreeItem {
    return element;
  }

  async getChildren(element?: ExtTreeNode): Promise<ExtTreeNode[]> {
    if (!element) {
      try {
        this.extensions = await this.client.getExtensions();
      } catch (err) {
        vscode.window.showErrorMessage(`LegionIO: failed to load extensions — ${String(err)}`);
        this.extensions = [];
      }
      return this.extensions.map((e) => new ExtensionItem(e));
    }

    if (element instanceof ExtensionItem) {
      return element.ext.runners.map((r) => new RunnerItem(element.ext.name, r));
    }

    return [];
  }
}

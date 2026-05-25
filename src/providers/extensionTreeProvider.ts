import * as vscode from 'vscode';
import type { LegionClient } from '../client';
import type { Extension } from '../types';

class ExtensionItem extends vscode.TreeItem {
  constructor(readonly ext: Extension) {
    super(ext.name, vscode.TreeItemCollapsibleState.Collapsed);
    this.description = ext.version ?? '';
    this.iconPath = new vscode.ThemeIcon('extensions');
    this.tooltip = `${ext.name} (${ext.module})${ext.version ? ` v${ext.version}` : ''}`;
    this.contextValue = 'extension';
  }
}

class RunnerItem extends vscode.TreeItem {
  constructor(
    readonly extensionName: string,
    readonly runnerName: string,
    readonly runnerClass: string,
    readonly functions: string[],
  ) {
    super(
      runnerName,
      functions.length > 0 ? vscode.TreeItemCollapsibleState.Collapsed : vscode.TreeItemCollapsibleState.None,
    );
    this.description = runnerClass;
    this.iconPath = new vscode.ThemeIcon('run');
    this.tooltip = `${extensionName}/${runnerName}\n${runnerClass}`;
    this.contextValue = 'runner';
  }
}

class FunctionItem extends vscode.TreeItem {
  constructor(
    readonly extensionName: string,
    readonly runnerName: string,
    readonly functionName: string,
  ) {
    super(functionName, vscode.TreeItemCollapsibleState.None);
    this.iconPath = new vscode.ThemeIcon('symbol-method');
    this.tooltip = `${extensionName}/${runnerName}#${functionName}`;
    this.contextValue = 'function';
    this.command = {
      command: 'legionio.invokeRunner',
      title: 'Invoke',
      arguments: [extensionName, runnerName, functionName],
    };
  }
}

type ExtTreeNode = ExtensionItem | RunnerItem | FunctionItem;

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
      } catch {
        this.extensions = [];
      }
      return this.extensions.map((e) => new ExtensionItem(e));
    }

    if (element instanceof ExtensionItem) {
      try {
        const runners = await this.client.getRunners(element.ext.name);
        return runners.map(
          (r) => new RunnerItem(element.ext.name, r.name, r.runner_class, r.functions ?? []),
        );
      } catch {
        return [];
      }
    }

    if (element instanceof RunnerItem) {
      return element.functions.map(
        (f) => new FunctionItem(element.extensionName, element.runnerName, f),
      );
    }

    return [];
  }
}

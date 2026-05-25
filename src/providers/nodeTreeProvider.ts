import * as vscode from 'vscode';
import type { LegionClient } from '../client';
import type { Node } from '../types';

class NodeItem extends vscode.TreeItem {
  constructor(readonly node: Node) {
    super(node.name ?? `Node #${node.id}`, vscode.TreeItemCollapsibleState.None);
    this.description = node.status ?? (node.active ? 'active' : 'inactive');
    this.iconPath = node.active
      ? new vscode.ThemeIcon('vm-running')
      : new vscode.ThemeIcon('vm-outline');
    this.tooltip = new vscode.MarkdownString(
      [
        `**Node #${node.id}**`,
        node.name ? `- Name: ${node.name}` : '',
        `- Active: ${node.active}`,
        node.status ? `- Status: ${node.status}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    );
    this.contextValue = 'node';
  }
}

export class NodeTreeProvider implements vscode.TreeDataProvider<NodeItem> {
  private readonly _onDidChangeTreeData = new vscode.EventEmitter<NodeItem | undefined | void>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  private nodes: Node[] = [];

  constructor(private readonly client: LegionClient) {}

  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: NodeItem): vscode.TreeItem {
    return element;
  }

  async getChildren(): Promise<NodeItem[]> {
    try {
      this.nodes = await this.client.getNodes();
    } catch {
      this.nodes = [];
    }
    return this.nodes.map((n) => new NodeItem(n));
  }
}

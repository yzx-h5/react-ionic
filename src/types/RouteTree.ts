export interface RouteTreeNode {
  id: string;
  title: string;
  path: string;
  componentPath?: string;
  icon?: string;
  parentId: string | null;
  level: number;
  order: number;
  isActive: boolean;
  createdTime?: string;
  updateTime?: string;
  subItems?: RouteTreeNode[];
  children?: RouteTreeNode[];
  _id?: string;
}

export interface RouteTreeProps {
  data: RouteTreeNode[];
  onEdit?: (node: RouteTreeNode) => void;
  onDelete?: (nodeId: string) => void;
  onAddChild?: (parentNode: RouteTreeNode) => void;
  onReorder?: (draggedNode: RouteTreeNode, targetNode: RouteTreeNode, position: 'before' | 'after') => void;
  onMoveToParent?: (draggedNode: RouteTreeNode, newParentNode: RouteTreeNode) => void;
  onCopy?: (node: RouteTreeNode) => void;
  onRefresh?: () => void;
}

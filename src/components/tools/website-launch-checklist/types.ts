export interface ChecklistItemDef {
  id: string;
  label: string;
  critical?: boolean;
  helper?: string;
}

export interface ChecklistCategoryDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  iconColor: string;
  iconColorDark: string;
  iconBg: string;
  items: ChecklistItemDef[];
}

export interface PersistedChecklistState {
  checked: Record<string, boolean>;
  pinned: Record<string, boolean>;
  collapsed: Record<string, boolean>;
}

export type ExportFormat = "md" | "txt" | "json";

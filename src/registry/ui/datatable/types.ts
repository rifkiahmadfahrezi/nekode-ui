import type * as React from "react";

export type SortDirection = "asc" | "desc";

export type ColumnPinPosition = "left" | "right";

/**
 * Which columns are pinned, by column key (`id ?? accessor`). Order inside
 * each list is the on-screen order, left to right.
 */
export interface ColumnPinningState {
  left?: string[];
  right?: string[];
}

export interface SortStatus<T> {
  columnAccessor: Extract<keyof T, string> | (string & {});
  direction: SortDirection;
}

export interface DataTableColumn<T> {
  accessor: Extract<keyof T, string> | (string & {});
  id?: string;
  title?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  sortable?: boolean;
  width?: number | string;
  render?: (record: T, rowIndex: number) => React.ReactNode;
  textAlign?: "left" | "center" | "right";
  /** Sticky offsets use each pinned column's rendered width (measured with ResizeObserver), so any `width` works. */
  pinned?: ColumnPinPosition;
  /**
   * Set to `false` to hide this column's pin menu when the table is wrapped
   * in `DataTableColumnPinMenu`. Defaults to `true`.
   */
  pinnable?: boolean;
  footer?: React.ReactNode | ((data: T[]) => React.ReactNode);
}

export interface RowContextMenuItem {
  key: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
  disabled?: boolean;
}

export interface DataTablePaginationProps {
  page: number;
  totalRecords: number;
  recordsPerPage: number;
  onPageChange: (page: number) => void;
  renderInfo?: (info: {
    from: number;
    to: number;
    totalRecords: number;
    page: number;
    totalPages: number;
  }) => React.ReactNode;
  siblingCount?: number;
  /** Defaults to the parent table's `fetching` state. */
  disabled?: boolean;
  className?: string;
  /** Extra controls next to the page buttons, e.g. `<DataTableRecordsPerPage />`. */
  children?: React.ReactNode;
  ref?: React.Ref<HTMLDivElement>;
}

export interface BaseDataTableProps<T> {
  data: T[];
  fetching?: boolean;
  columns: DataTableColumn<T>[];
  idAccessor?: keyof T | ((record: T) => React.Key);
  selectedRecords?: T[];
  onSelectedRecordsChange?: (records: T[]) => void;
  height?: number;
  noRecordsText?: string;
  highlightOnHover?: boolean;
  onRowClick?: (record: T, rowIndex: number) => void;
  className?: string;
  variant?: "bordered" | "borderless";
  rowClassName?: string | ((record: T, rowIndex: number) => string | undefined);
  rowStyle?:
    | React.CSSProperties
    | ((record: T, rowIndex: number) => React.CSSProperties | undefined);
  headerClassName?: string;
  headerStyle?: React.CSSProperties;

  /**
   * Pinned columns, by column key. Leave it out to start from each column's
   * `pinned` and let the table track changes itself; pass it to control
   * pinning (e.g. to persist a user's choice). When set, it replaces every
   * column's `pinned`.
   */
  columnPinning?: ColumnPinningState;
  /** Called when a user pins or unpins a column through `DataTableColumnPinMenu`. */
  onColumnPinningChange?: (pinning: ColumnPinningState) => void;

  renderRowSubContent?: (record: T, rowIndex: number) => React.ReactNode;
  rowExpandable?: (record: T, rowIndex: number) => boolean;
  expandOnRowClick?: boolean;
  singleExpand?: boolean;
  expandedRecordIds?: React.Key[];
  onExpandedRecordIdsChange?: (ids: React.Key[]) => void;

  /**
   * Opt-in parts rendered below the table, e.g. `<DataTablePagination />`.
   * They read `variant`/`fetching` from the table through context.
   */
  children?: React.ReactNode;

  headerRef?: React.Ref<HTMLTableSectionElement>;
  bodyRef?: React.Ref<HTMLTableSectionElement>;
  tableRef?: React.Ref<HTMLTableElement>;
  scrollViewportRef?: React.Ref<HTMLDivElement>;
  rowRef?: (
    element: HTMLTableRowElement | null,
    record: T,
    rowIndex: number,
  ) => void;
}

export type SortProps<T> = {
  sortStatus?: SortStatus<T>;
  onSortStatusChange?: (status: SortStatus<T>) => void;
};
export type RequiredSortProps<T> = {
  sortStatus: SortStatus<T>;
  onSortStatusChange: (status: SortStatus<T>) => void;
};

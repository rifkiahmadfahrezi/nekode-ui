import type * as React from "react";
import { useCallback } from "react";
import type {
  ColumnPinningState,
  ColumnPinPosition,
  DataTableColumn,
} from "./types";

export function getRecordId<T>(
  record: T,
  idAccessor?: keyof T | ((record: T) => React.Key),
): React.Key {
  if (typeof idAccessor === "function") return idAccessor(record);
  if (idAccessor) return record[idAccessor] as unknown as React.Key;
  // Prefer a conventional `id` field; stringifying is a slow last resort
  // and treats identical records as the same row.
  const id = (record as { id?: unknown } | null)?.id;
  if (typeof id === "string" || typeof id === "number") return id;
  return JSON.stringify(record);
}

/** Stable, module-level (never recreated) — safe to pass straight into memoized children. */
export function getColumnKey<T>(col: DataTableColumn<T>): string {
  return col.id ?? col.accessor;
}

/**
 * Orders columns as left-pinned, unpinned, right-pinned. With a `pinning`
 * state, that state decides every column's `pinned` (and the order inside
 * each pinned group); otherwise each column's own `pinned` is used.
 * Columns whose pin doesn't change keep their object identity.
 */
export function computeOrderedColumns<T>(
  columns: DataTableColumn<T>[],
  pinning?: ColumnPinningState | null,
): DataTableColumn<T>[] {
  if (!pinning) {
    const left = columns.filter((c) => c.pinned === "left");
    const right = columns.filter((c) => c.pinned === "right");
    const middle = columns.filter(
      (c) => c.pinned !== "left" && c.pinned !== "right",
    );
    return [...left, ...middle, ...right];
  }

  const byKey = new Map(columns.map((c) => [getColumnKey(c), c] as const));
  const taken = new Set<string>();
  const pick = (keys: string[] | undefined, position: ColumnPinPosition) => {
    const out: DataTableColumn<T>[] = [];
    for (const key of keys ?? []) {
      const col = byKey.get(key);
      if (!col || taken.has(key)) continue;
      taken.add(key);
      out.push(col.pinned === position ? col : { ...col, pinned: position });
    }
    return out;
  };
  const left = pick(pinning.left, "left");
  const right = pick(pinning.right, "right");
  const middle = columns
    .filter((c) => !taken.has(getColumnKey(c)))
    .map((c) => (c.pinned ? { ...c, pinned: undefined } : c));
  return [...left, ...middle, ...right];
}

/** Pinning state described by the columns' own `pinned` fields. */
export function getColumnPinningFromColumns<T>(
  columns: DataTableColumn<T>[],
): ColumnPinningState {
  return {
    left: columns.filter((c) => c.pinned === "left").map(getColumnKey),
    right: columns.filter((c) => c.pinned === "right").map(getColumnKey),
  };
}

/**
 * Returns a new pinning state with `columnKey` pinned to `position`, or
 * unpinned when `position` is `false`. A newly pinned column lands next to
 * the scrolling area: last of the left group, first of the right group.
 */
export function updateColumnPinning(
  pinning: ColumnPinningState,
  columnKey: string,
  position: ColumnPinPosition | false,
): ColumnPinningState {
  const left = (pinning.left ?? []).filter((k) => k !== columnKey);
  const right = (pinning.right ?? []).filter((k) => k !== columnKey);
  if (position === "left") left.push(columnKey);
  if (position === "right") right.unshift(columnKey);
  return { left, right };
}

/**
 * Sticky offsets for pinned columns. `measuredWidths` (rendered `<th>`
 * widths by column key) wins over the declared `width`, which only covers
 * numeric widths; anything else falls back to `defaultWidth`.
 */
export function computePinOffsets<T>(
  orderedColumns: DataTableColumn<T>[],
  leadingGutter: number,
  defaultWidth: number,
  measuredWidths?: Record<string, number>,
) {
  const widthOf = (col: DataTableColumn<T>) => {
    const measured = measuredWidths?.[getColumnKey(col)];
    if (measured && measured > 0) return measured;
    return typeof col.width === "number" ? col.width : defaultWidth;
  };

  const leftPinnedCols = orderedColumns.filter((c) => c.pinned === "left");
  const rightPinnedCols = orderedColumns.filter((c) => c.pinned === "right");

  const leftOffsets: Record<string, number> = {};
  let lo = leadingGutter;
  for (const col of leftPinnedCols) {
    const key = getColumnKey(col);
    leftOffsets[key] = lo;
    lo += widthOf(col);
  }

  const rightOffsets: Record<string, number> = {};
  let ro = 0;
  for (let i = rightPinnedCols.length - 1; i >= 0; i--) {
    const col = rightPinnedCols[i];
    const key = getColumnKey(col);
    rightOffsets[key] = ro;
    ro += widthOf(col);
  }

  return { leftOffsets, rightOffsets, leftPinnedCols, rightPinnedCols };
}

export function getPaginationRange(
  current: number,
  total: number,
  siblingCount = 1,
): (number | "ellipsis")[] {
  const totalVisible = siblingCount * 2 + 5;
  if (totalVisible >= total) {
    return Array.from({ length: Math.max(total, 0) }, (_, i) => i + 1);
  }
  const leftSibling = Math.max(current - siblingCount, 1);
  const rightSibling = Math.min(current + siblingCount, total);
  const showLeftEllipsis = leftSibling > 2;
  const showRightEllipsis = rightSibling < total - 1;

  const pages: (number | "ellipsis")[] = [1];
  if (showLeftEllipsis) pages.push("ellipsis");
  for (let i = leftSibling; i <= rightSibling; i++) {
    if (i !== 1 && i !== total) pages.push(i);
  }
  if (showRightEllipsis) pages.push("ellipsis");
  if (total > 1) pages.push(total);
  return pages;
}

/** Merge multiple refs (object or callback) into a single stable callback ref. */
export function useMergedRef<T>(
  ...refs: Array<React.Ref<T> | undefined>
): React.RefCallback<T> {
  return useCallback((node: T | null) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") ref(node);
      else (ref as React.MutableRefObject<T | null>).current = node;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, refs);
}

/**
 * Row number for a "No." column, accounting for pagination — e.g. row 0 on
 * page 2 with 10 records/page is #11, not #1.
 */
export function getSequenceNumber(
  rowIndex: number,
  page?: number,
  recordsPerPage?: number,
): number {
  if (page && recordsPerPage) return (page - 1) * recordsPerPage + rowIndex + 1;
  return rowIndex + 1;
}

/**
 * Ready-made column definition for a "No." / sequence-number column.
 * Pass `page`/`recordsPerPage` when paginating so numbering continues
 * across pages instead of resetting to 1 on every page.
 *
 *   columns={[createSequenceColumn({ page, recordsPerPage }), ...yourColumns]}
 */
export function createSequenceColumn<T>(options?: {
  title?: React.ReactNode;
  width?: number | string;
  page?: number;
  recordsPerPage?: number;
  /** Override the (otherwise unused) synthetic accessor/id, e.g. if "no" collides with a real field. */
  accessor?: string;
  pinned?: "left" | "right";
}): DataTableColumn<T> {
  const {
    title = "No.",
    width = 56,
    page,
    recordsPerPage,
    accessor = "__sequence",
    pinned,
  } = options ?? {};
  return {
    accessor,
    title,
    width,
    pinned,
    textAlign: "center",
    render: (_record, rowIndex) =>
      getSequenceNumber(rowIndex, page, recordsPerPage),
  };
}

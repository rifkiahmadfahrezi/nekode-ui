"use client";

import {
  ArrowLeftToLine,
  ArrowRightToLine,
  Check,
  Pin,
  PinOff,
} from "lucide-react";
import * as React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  type DataTableHeaderActionApi,
  type DataTableHeaderActionBridge,
  DataTableHeaderActionContext,
} from "./context";

export interface DataTableColumnPinMenuLabels {
  pinLeft?: React.ReactNode;
  pinRight?: React.ReactNode;
  unpin?: React.ReactNode;
  /** Accessible label for a header's pin button. Gets the column's title text. */
  trigger?: (columnTitle: string) => string;
}

export interface DataTableColumnPinMenuProps {
  /** Usually a single `<DataTable />`. */
  children: React.ReactNode;
  /** Override the menu text, e.g. for another language. */
  labels?: DataTableColumnPinMenuLabels;
  className?: string;
}

const DEFAULT_LABELS = {
  pinLeft: "Pin to left",
  pinRight: "Pin to right",
  unpin: "Unpin",
  trigger: (title: string) => `Pin options for ${title}`,
} satisfies Required<DataTableColumnPinMenuLabels>;

/**
 * Opt-in pin menu for `DataTable` headers. Wrap the table with it and every
 * column header gets a pin button, so users can pin any column to the left
 * or right edge, or unpin it:
 *
 *   <DataTableColumnPinMenu>
 *     <DataTable data={rows} columns={columns} />
 *   </DataTableColumnPinMenu>
 *
 * The table keeps the pin state. Pass `columnPinning` and
 * `onColumnPinningChange` to `DataTable` to control or persist it, and set
 * `pinnable: false` on a column to leave it without a menu. Kept out of the
 * core table so tables without it never ship the dropdown.
 */
export function DataTableColumnPinMenu({
  children,
  labels,
  className,
}: DataTableColumnPinMenuProps) {
  const labelsRef = React.useRef(labels);
  React.useLayoutEffect(() => {
    labelsRef.current = labels;
  });

  const bridge = React.useMemo<DataTableHeaderActionBridge>(
    () => ({
      renderHeaderAction: (api) =>
        api.column.pinnable === false ? null : (
          <ColumnPinButton
            api={api}
            labels={{ ...DEFAULT_LABELS, ...labelsRef.current }}
            className={className}
          />
        ),
    }),
    [className],
  );

  return (
    <DataTableHeaderActionContext.Provider value={bridge}>
      {children}
    </DataTableHeaderActionContext.Provider>
  );
}

function ColumnPinButton({
  api,
  labels,
  className,
}: {
  api: DataTableHeaderActionApi;
  labels: Required<DataTableColumnPinMenuLabels>;
  className?: string;
}) {
  const { pinned, pin, column } = api;
  const title =
    typeof column.title === "string" || typeof column.title === "number"
      ? String(column.title)
      : column.accessor;

  const options = [
    {
      key: "left",
      value: "left" as const,
      label: labels.pinLeft,
      icon: <ArrowLeftToLine />,
    },
    {
      key: "right",
      value: "right" as const,
      label: labels.pinRight,
      icon: <ArrowRightToLine />,
    },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={labels.trigger(title)}
        data-pinned={pinned}
        className={cn(
          "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-opacity outline-none hover:bg-muted hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/50",
          // Unpinned headers show the button on hover/focus only, so a wide
          // table doesn't turn into a row of pins. Touch screens can't hover.
          !pinned &&
            "opacity-0 group-hover/th:opacity-100 data-[popup-open]:opacity-100 data-[state=open]:opacity-100 [@media(hover:none)]:opacity-100",
          pinned && "text-foreground",
          className,
        )}
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
      >
        <Pin
          className={cn("size-3.5", pinned && "fill-current")}
          aria-hidden="true"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-auto min-w-40">
        {options.map((option) => (
          <DropdownMenuItem
            key={option.key}
            onClick={() => pin(pinned === option.value ? false : option.value)}
          >
            {option.icon}
            <span className="flex-1">{option.label}</span>
            {pinned === option.value && <Check aria-hidden="true" />}
          </DropdownMenuItem>
        ))}
        {pinned && (
          <DropdownMenuItem onClick={() => pin(false)}>
            <PinOff />
            <span className="flex-1">{labels.unpin}</span>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

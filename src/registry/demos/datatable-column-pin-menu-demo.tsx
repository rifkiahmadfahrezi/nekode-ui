"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  type ColumnPinningState,
  DataTable,
  type DataTableColumn,
  DataTableColumnPinMenu,
} from "@/components/ui/datatable";

type Invoice = {
  id: string;
  customer: string;
  plan: string;
  amount: string;
  status: string;
  updated: string;
};

const invoices: Invoice[] = [
  {
    id: "INV-1048",
    customer: "Arunika Studio",
    plan: "Pro",
    amount: "Rp 1.200.000",
    status: "Paid",
    updated: "Today",
  },
  {
    id: "INV-1047",
    customer: "Nusa Digital",
    plan: "Team",
    amount: "Rp 2.400.000",
    status: "Pending",
    updated: "Yesterday",
  },
  {
    id: "INV-1046",
    customer: "Lentera Co.",
    plan: "Starter",
    amount: "Rp 490.000",
    status: "Paid",
    updated: "18 Aug",
  },
];

const columns: DataTableColumn<Invoice>[] = [
  { accessor: "id", title: "Invoice", width: 130, pinnable: false },
  { accessor: "customer", title: "Customer", width: 180 },
  { accessor: "plan", title: "Plan", width: 160 },
  { accessor: "amount", title: "Amount", width: 170, textAlign: "right" },
  { accessor: "status", title: "Status", width: 160 },
  { accessor: "updated", title: "Updated", width: 140, textAlign: "right" },
];

const DEFAULT_PINNING: ColumnPinningState = { left: ["id"], right: [] };

export function DataTableColumnPinMenuDemo() {
  const [pinning, setPinning] =
    React.useState<ColumnPinningState>(DEFAULT_PINNING);

  const summary = [
    pinning.left?.length && `left: ${pinning.left.join(", ")}`,
    pinning.right?.length && `right: ${pinning.right.join(", ")}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="text-muted-foreground">
          Pinned: {summary || "none"}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setPinning(DEFAULT_PINNING)}
        >
          Reset
        </Button>
      </div>
      <DataTableColumnPinMenu>
        <DataTable
          data={invoices}
          columns={columns}
          idAccessor="id"
          columnPinning={pinning}
          onColumnPinningChange={setPinning}
        />
      </DataTableColumnPinMenu>
    </div>
  );
}

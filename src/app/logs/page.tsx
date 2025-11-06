"use client";

import { useEffect, useState } from "react";
import { getAllDocuments } from "@/lib/firestoreHelpers";
import type { MaintenanceLog } from "@/lib/types";
import { exportToCSV } from "@/lib/csv";
import Button from "@/components/ui/Button";
import { DownloadIcon, PlusIcon } from "@/components/ui/Icons";
import { Table, THead, TRows, TRow } from "@/components/ui/Table";
import Skeleton from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";

export default function LogsListPage() {
  const [rows, setRows] = useState<Array<MaintenanceLog & { id: string }>>([]);
  const [loading, setLoading] = useState(true);
  const { notify } = useToast();

  useEffect(() => {
    (async () => {
      const data = await getAllDocuments<MaintenanceLog>("maintenance_logs");
      setRows(data as Array<MaintenanceLog & { id: string }>);
      setLoading(false);
    })();
  }, []);

  function onExport() {
    exportToCSV(rows, "maintenance_logs.csv");
    notify({ variant: "success", title: "Exported", description: "maintenance_logs.csv" });
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Maintenance Logs</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onExport}>
            <DownloadIcon className="h-4 w-4" />
            Export to CSV
          </Button>
          <Button href="/logs/new">
            <PlusIcon className="h-4 w-4" />
            Add Log
          </Button>
        </div>
      </div>

      <Table>
        <THead>
          <div className="grid grid-cols-[1fr_1fr_2fr_1fr] gap-2">
            <div>Date</div>
            <div>Type</div>
            <div>Action Taken</div>
            <div>Serviced By</div>
          </div>
        </THead>
        {loading ? (
          <div className="p-3">
            <div className="grid grid-cols-[1fr_1fr_2fr_1fr] gap-2">
              <Skeleton className="h-6" />
              <Skeleton className="h-6" />
              <Skeleton className="h-6" />
              <Skeleton className="h-6" />
            </div>
            <div className="mt-3 space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="grid grid-cols-[1fr_1fr_2fr_1fr] items-center gap-2">
                  <Skeleton className="h-5" />
                  <Skeleton className="h-5" />
                  <Skeleton className="h-5" />
                  <Skeleton className="h-5" />
                </div>
              ))}
            </div>
          </div>
        ) : rows.length === 0 ? (
          <div className="p-4 text-sm text-gray-500">No logs yet.</div>
        ) : (
          <TRows>
            {rows.map((r) => (
              <TRow key={r.id} className="grid grid-cols-[1fr_1fr_2fr_1fr]">
                <div className="tabular-nums">{r.serviceDate}</div>
                <div>{r.maintenanceType}</div>
                <div className="truncate" title={r.actionTaken || undefined}>{r.actionTaken || "—"}</div>
                <div className="truncate">{r.servicedBy || "—"}</div>
              </TRow>
            ))}
          </TRows>
        )}
      </Table>
    </div>
  );
}

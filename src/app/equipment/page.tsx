"use client";

import { useEffect, useState } from "react";
import { addDocument, getAllDocuments, updateDocument } from "@/lib/firestoreHelpers";
import type { Equipment, EquipmentStatus } from "@/lib/types";
import { exportToCSV } from "@/lib/csv";
import Button from "@/components/ui/Button";
import { DownloadIcon, PlusIcon } from "@/components/ui/Icons";
import Badge from "@/components/ui/Badge";
import { Table, THead, TRows, TRow } from "@/components/ui/Table";
import Skeleton from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";

const STATUS_OPTIONS: EquipmentStatus[] = [
  "Operational",
  "Under Repair",
  "Out of Service",
  "Decommissioned",
];

export default function EquipmentListPage() {
  const [rows, setRows] = useState<Array<Equipment & { id: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { notify } = useToast();

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllDocuments<Equipment>("equipment");
      setRows(data as Array<Equipment & { id: string }>);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load equipment");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  function onExport() {
    const csvRows = rows.map((r) => ({
      id: r.id,
      name: r.name,
      serialNumber: r.serialNumber || "",
      brandModel: r.brandModel || "",
      status: r.status,
      locationId: r.locationId || "",
      dateAcquired: r.dateAcquired || "",
      assetType: r.assetType || "",
      pmFrequency: r.pmFrequency ?? "",
      lastPMDate: r.lastPMDate || "",
    }));
    exportToCSV(csvRows, "equipment.csv");
    notify({ variant: "success", title: "Exported", description: "equipment.csv" });
  }

  async function changeStatus(id: string, newStatus: EquipmentStatus) {
    try {
      await updateDocument<Equipment>("equipment", id, { status: newStatus });
      // status audit: write a maintenance log
      await addDocument("maintenance_logs", {
        equipmentId: id,
        serviceDate: new Date().toISOString().split("T")[0],
        maintenanceType: "Status Change",
        actionTaken: `Status changed to ${newStatus}`,
        servicedBy: "system",
      });
      notify({ variant: "success", title: "Status updated", description: newStatus });
      await load();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to update";
      setError(msg);
      notify({ variant: "error", title: "Update failed", description: msg });
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Equipment</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onExport}>
            <DownloadIcon className="h-4 w-4" />
            Export to CSV
          </Button>
          <Button href="/equipment/new">
            <PlusIcon className="h-4 w-4" />
            Add Equipment
          </Button>
        </div>
      </div>
      {error && (
        <div className="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <Table>
        <THead>
          <div className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-2">
            <div>Name</div>
            <div>Status</div>
            <div>Asset Type</div>
            <div className="text-right">Actions</div>
          </div>
        </THead>
        {loading ? (
          <div className="p-3">
            <div className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-2">
              <Skeleton className="h-6" />
              <Skeleton className="h-6" />
              <Skeleton className="h-6" />
              <Skeleton className="h-6" />
            </div>
            <div className="mt-3 space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="grid grid-cols-[2fr_1fr_1fr_1fr] items-center gap-2">
                  <Skeleton className="h-5" />
                  <Skeleton className="h-5" />
                  <Skeleton className="h-5" />
                  <Skeleton className="h-8" />
                </div>
              ))}
            </div>
          </div>
        ) : rows.length === 0 ? (
          <div className="p-4 text-sm text-gray-500">No equipment yet.</div>
        ) : (
          <TRows>
            {rows.map((r) => (
              <TRow key={r.id} className="grid grid-cols-[2fr_1fr_1fr_1fr]">
                <div className="truncate" title={r.brandModel || undefined}>{r.name}</div>
                <div className="truncate">
                  {r.status === "Under Repair" ? (
                    <Badge variant="danger">{r.status}</Badge>
                  ) : r.status === "Out of Service" ? (
                    <Badge variant="warning">{r.status}</Badge>
                  ) : r.status === "Decommissioned" ? (
                    <Badge variant="neutral">{r.status}</Badge>
                  ) : (
                    <Badge variant="success">{r.status}</Badge>
                  )}
                </div>
                <div className="truncate">{r.assetType || "—"}</div>
                <div className="text-right">
                  <select className="rounded border border-gray-300 px-2 py-1" value={r.status} onChange={(e) => changeStatus(r.id!, e.target.value as EquipmentStatus)}>
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </TRow>
            ))}
          </TRows>
        )}
      </Table>
    </div>
  );
}

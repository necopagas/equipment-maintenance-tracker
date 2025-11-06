"use client";

import { use, useEffect, useState } from "react";
import { getDocumentById, queryDocuments } from "@/lib/firestoreHelpers";
import Button from "@/components/ui/Button";
import { PrinterIcon } from "@/components/ui/Icons";
import type { Equipment, MaintenanceLog } from "@/lib/types";

export default function EquipmentReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [equipment, setEquipment] = useState<(Equipment & { id: string }) | null>(null);
  const [logs, setLogs] = useState<Array<MaintenanceLog & { id: string }>>([]);

  useEffect(() => {
    (async () => {
  const eq = await getDocumentById<Equipment>("equipment", id);
  setEquipment(eq as (Equipment & { id: string }) | null);
      const lg = await queryDocuments<MaintenanceLog>("maintenance_logs", [{ column: "equipment_id", value: id }]);
      setLogs(lg as Array<MaintenanceLog & { id: string }>);
    })();
  }, [id]);

  if (!equipment) return <div>Loading…</div>;

  return (
    <div className="mx-auto max-w-4xl bg-white p-6 print:p-0">
      <style jsx global>{`
        @media print {
          .no-print { display: none; }
          main { padding: 0 !important; }
          .card { border: 1px solid #000; }
        }
      `}</style>

      <div className="no-print mb-4 flex justify-end">
        <Button variant="outline" onClick={() => window.print()}>
          <PrinterIcon className="h-4 w-4" />
          Print
        </Button>
      </div>

      <div className="mb-4 border p-4 card">
        <h1 className="text-xl font-semibold">Equipment Report</h1>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <div><span className="font-medium">Name:</span> {equipment.name}</div>
          <div><span className="font-medium">Status:</span> {equipment.status}</div>
          <div><span className="font-medium">Serial Number:</span> {equipment.serialNumber || "—"}</div>
          <div><span className="font-medium">Brand/Model:</span> {equipment.brandModel || "—"}</div>
          <div><span className="font-medium">Asset Type:</span> {equipment.assetType || "—"}</div>
          <div><span className="font-medium">Date Acquired:</span> {equipment.dateAcquired || "—"}</div>
          <div><span className="font-medium">PM Frequency:</span> {equipment.pmFrequency ?? "—"}</div>
          <div><span className="font-medium">Last PM Date:</span> {equipment.lastPMDate || "—"}</div>
        </div>
      </div>

      <div className="border p-4 card">
        <h2 className="mb-2 text-lg font-semibold">Maintenance History</h2>
        {logs.length === 0 ? (
          <div className="text-sm text-gray-500">No logs.</div>
        ) : (
          <table className="w-full table-fixed border-collapse text-sm">
            <thead>
              <tr>
                <th className="border px-2 py-1 text-left">Date</th>
                <th className="border px-2 py-1 text-left">Type</th>
                <th className="border px-2 py-1 text-left">Action Taken</th>
                <th className="border px-2 py-1 text-left">Serviced By</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="border px-2 py-1">{l.serviceDate}</td>
                  <td className="border px-2 py-1">{l.maintenanceType}</td>
                  <td className="border px-2 py-1">{l.actionTaken || "—"}</td>
                  <td className="border px-2 py-1">{l.servicedBy || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { getAllDocuments } from "@/lib/firestoreHelpers";
import type { RepairRequest } from "@/lib/types";
import Badge from "@/components/ui/Badge";
import { Table, THead, TRows, TRow } from "@/components/ui/Table";

// Reserved for future color mapping if we display raw text instead of badges.

export default function RequestsListPage() {
  const [rows, setRows] = useState<Array<RepairRequest & { id: string }>>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
  const data = (await getAllDocuments<RepairRequest>("repair_requests")) as Array<RepairRequest & { id: string }>;
  // sort newest first by createdAt if present (ISO string sort works lexicographically)
  data.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  setRows(data);
      setLoading(false);
    })();
  }, []);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Repair Requests</h1>
        <div className="text-sm text-gray-500">Create via location: Locations → Location → Create Job Order</div>
      </div>

      <Table>
        <THead>
          <div className="grid grid-cols-[1fr_2fr_1fr_1fr] gap-2">
            <div>Reported By</div>
            <div>Description</div>
            <div>Priority</div>
            <div>Status</div>
          </div>
        </THead>
        {loading ? (
          <div className="p-4 text-sm text-gray-500">Loading…</div>
        ) : rows.length === 0 ? (
          <div className="p-4 text-sm text-gray-500">No requests yet.</div>
        ) : (
          <TRows>
            {rows.map((r) => (
              <TRow key={r.id} className="grid grid-cols-[1fr_2fr_1fr_1fr]">
                <div className="truncate" title={r.contactNumber || undefined}>{r.reportedBy}</div>
                <div className="truncate" title={r.description}>{r.description}</div>
                <div className="truncate">
                  {r.priority === "High" ? (
                    <Badge variant="danger">High</Badge>
                  ) : r.priority === "Medium" ? (
                    <Badge variant="warning">Medium</Badge>
                  ) : (
                    <Badge variant="neutral">Low</Badge>
                  )}
                </div>
                <div className="truncate">
                  {r.status === "Completed" ? (
                    <Badge variant="success">Completed</Badge>
                  ) : r.status === "Cancelled" ? (
                    <Badge variant="neutral">Cancelled</Badge>
                  ) : r.status === "In Progress" ? (
                    <Badge variant="info">In Progress</Badge>
                  ) : (
                    <Badge variant="danger">New</Badge>
                  )}
                </div>
              </TRow>
            ))}
          </TRows>
        )}
      </Table>
    </div>
  );
}

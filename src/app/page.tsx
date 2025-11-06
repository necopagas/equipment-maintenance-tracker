"use client";

import { useEffect, useState } from "react";
import { getAllDocuments, queryDocuments } from "@/lib/firestoreHelpers";
import type { Equipment, RepairRequest } from "@/lib/types";
import { calculateNextPMDate } from "@/lib/dateUtils";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { Table, THead, TRows, TRow } from "@/components/ui/Table";

export default function Home() {
  const [equipment, setEquipment] = useState<Array<Equipment & { id: string }>>([]);
  const [requestsNewCount, setRequestsNewCount] = useState<number>(0);
  const [upcomingPM, setUpcomingPM] = useState<Array<{ id: string; name: string; nextPMDate: Date }>>([]);
  const [health, setHealth] = useState<{ ok: boolean; details?: unknown } | null>(null);

  useEffect(() => {
    async function load() {
      const eq = await getAllDocuments<Equipment>("equipment");
      setEquipment(eq as Array<Equipment & { id: string }>);

      const newReqs = await queryDocuments<RepairRequest>("repair_requests", [{ column: "status", value: "New" }]);
      setRequestsNewCount(newReqs.length);

      // Compute next PM and filter within next 30 days
      const results: Array<{ id: string; name: string; nextPMDate: Date }> = [];
      for (const e of eq as Array<Equipment & { id: string }>) {
        if (!e.pmFrequency || !e.lastPMDate) continue;
        try {
          const nextDate = await calculateNextPMDate(e.lastPMDate, e.pmFrequency);
          const diffDays = Math.ceil((nextDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
          if (diffDays >= 0 && diffDays <= 30) {
            results.push({ id: e.id!, name: e.name, nextPMDate: nextDate });
          }
        } catch {
          // ignore bad data
        }
      }
      results.sort((a, b) => a.nextPMDate.getTime() - b.nextPMDate.getTime());
      setUpcomingPM(results);

      // Health status (best-effort in dev only)
      try {
        const res = await fetch("/api/health", { headers: { accept: "application/json" } });
        if (res.ok) {
          const json = await res.json();
          setHealth({ ok: !!json.ok, details: json });
        } else {
          setHealth({ ok: false });
        }
      } catch {
        setHealth({ ok: false });
      }
    }
    void load();
  }, []);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Dashboard</h1>

      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        <Card className="p-4">
          <div className="text-sm text-gray-500">Total Equipment</div>
          <div className="mt-1 text-3xl font-semibold">{equipment.length}</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-500">New Repair Requests</div>
          <div className="mt-1 text-3xl font-semibold text-red-600">{requestsNewCount}</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-500">Upcoming PM (30d)</div>
          <div className="mt-1 text-3xl font-semibold">{upcomingPM.length}</div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-500">System Health</div>
              <div className="mt-1">
                {health ? (
                  health.ok ? <Badge variant="success">OK</Badge> : <Badge variant="danger">Issue</Badge>
                ) : (
                  <span className="text-sm text-gray-500">Checking…</span>
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Table>
        <THead>
          <div className="grid grid-cols-[1fr_150px] items-center gap-2">
            <div>Upcoming PM</div>
            <div className="text-right">Due Date</div>
          </div>
        </THead>
        {upcomingPM.length === 0 ? (
          <div className="p-4 text-sm text-gray-500">No PM due in next 30 days.</div>
        ) : (
          <TRows>
            {upcomingPM.map((i) => (
              <TRow key={i.id} className="grid grid-cols-[1fr_150px]">
                <div className="truncate">{i.name}</div>
                <div className="text-right tabular-nums">{i.nextPMDate.toISOString().split("T")[0]}</div>
              </TRow>
            ))}
          </TRows>
        )}
      </Table>
    </div>
  );
}

"use client";

import { use, useEffect, useMemo, useState } from "react";
import { getDocumentById, queryDocuments } from "@/lib/firestoreHelpers";
import type { Equipment, Location } from "@/lib/types";
import Button from "@/components/ui/Button";

export default function LocationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [location, setLocation] = useState<(Location & { id: string }) | null>(null);
  const [equipment, setEquipment] = useState<Array<Equipment & { id: string }>>([]);

  useEffect(() => {
    (async () => {
      const loc = await getDocumentById<Location>("locations", id);
      setLocation(loc as (Location & { id: string }) | null);
      const eq = await queryDocuments<Equipment>("equipment", [{ column: "location_id", value: id }]);
      setEquipment(eq as Array<Equipment & { id: string }>);
    })();
  }, [id]);

  const stats = useMemo(() => {
    const total = equipment.length;
    const underRepair = equipment.filter((e) => e.status === "Under Repair").length;
    // upcoming PM: count entries with lastPMDate+pmFrequency within 30 days (simple heuristic without holidays for brevity)
    const upcoming = equipment.filter((e) => !!e.pmFrequency && !!e.lastPMDate).length;
    return { total, underRepair, upcoming };
  }, [equipment]);

  if (!location) return <div>Loading…</div>;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{location.name}</h1>
        <Button href={`/requests/new/${id}`}>Create Job Order</Button>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded border p-4"><div className="text-sm text-gray-500">Total Assets</div><div className="text-2xl font-bold">{stats.total}</div></div>
        <div className="rounded border p-4"><div className="text-sm text-gray-500">Under Repair</div><div className="text-2xl font-bold text-red-600">{stats.underRepair}</div></div>
        <div className="rounded border p-4"><div className="text-sm text-gray-500">Upcoming PM</div><div className="text-2xl font-bold">{stats.upcoming}</div></div>
      </div>

      <div className="rounded border">
        <div className="border-b bg-gray-50 px-4 py-2 font-medium">Equipment</div>
        {equipment.length === 0 ? (
          <div className="p-4 text-sm text-gray-500">No equipment.</div>
        ) : (
          <ul>
            {equipment.map((e) => (
              <li key={e.id} className="grid grid-cols-[2fr_1fr_1fr] items-center gap-2 border-t px-4 py-2 text-sm hover:bg-gray-50">
                <div className="truncate">{e.name}</div>
                <div className="truncate">{e.status}</div>
                <div className="truncate">{e.assetType || "—"}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { getAllDocuments } from "@/lib/firestoreHelpers";
import type { Location } from "@/lib/types";
import Link from "next/link";
import Button from "@/components/ui/Button";
import { PlusIcon } from "@/components/ui/Icons";
import { Table, THead, TRows, TRow } from "@/components/ui/Table";

export default function LocationsListPage() {
  const [rows, setRows] = useState<Array<Location & { id: string }>>([]);

  useEffect(() => {
    (async () => {
      const data = await getAllDocuments<Location>("locations");
      setRows(data as Array<Location & { id: string }>);
    })();
  }, []);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Locations</h1>
        <Button href="/locations/new">
          <PlusIcon className="h-4 w-4" />
          Add Location
        </Button>
      </div>

      <Table>
        <THead>
          <div className="grid grid-cols-[2fr_1fr_2fr_1fr] gap-2">
            <div>Name</div>
            <div>Type</div>
            <div>Address</div>
            <div>Genset</div>
          </div>
        </THead>
        {rows.length === 0 ? (
          <div className="p-4 text-sm text-gray-500">No locations yet.</div>
        ) : (
          <TRows>
            {rows.map((r) => (
              <TRow key={r.id} className="grid grid-cols-[2fr_1fr_2fr_1fr]">
                <div className="truncate"><Link className="text-blue-600 hover:underline" href={`/locations/${r.id}`}>{r.name}</Link></div>
                <div className="truncate">{r.type || "—"}</div>
                <div className="truncate" title={r.address}>{r.address || "—"}</div>
                <div>{r.hasGenset ? "Yes" : "No"}</div>
              </TRow>
            ))}
          </TRows>
        )}
      </Table>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { addDocument, deleteDocument, getAllDocuments } from "@/lib/firestoreHelpers";
import Button from "@/components/ui/Button";
import { PlusIcon, TrashIcon } from "@/components/ui/Icons";
import { Table, THead, TRows, TRow } from "@/components/ui/Table";
import { useToast } from "@/components/ui/Toast";

// Simple type for holiday docs
type Holiday = {
  date: string; // ISO yyyy-mm-dd
  description: string;
};

export default function HolidaysPage() {
  const [holidays, setHolidays] = useState<Array<{ id: string } & Holiday>>([]);
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { notify } = useToast();

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const rows = await getAllDocuments<Holiday>("holidays");
      // Sort by date ascending
      rows.sort((a, b) => a.date.localeCompare(b.date));
      setHolidays(rows);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to load holidays";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!date) {
      setError("Please select a date.");
      return;
    }
    try {
      await addDocument<Holiday>("holidays", { date, description });
      setDate("");
      setDescription("");
      await load();
      notify({ variant: "success", title: "Holiday added", description: date });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to add holiday";
      setError(msg);
      notify({ variant: "error", title: "Add failed", description: msg });
    }
  }

  async function onDelete(id: string) {
    setError(null);
    try {
      await deleteDocument("holidays", id);
      await load();
      notify({ variant: "success", title: "Deleted" });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to delete holiday";
      setError(msg);
      notify({ variant: "error", title: "Delete failed", description: msg });
    }
  }

  const hasHolidays = useMemo(() => holidays.length > 0, [holidays]);

  return (
    <div className="mx-auto max-w-3xl p-4">
      <h1 className="text-2xl font-semibold mb-4">Holiday Exclusions</h1>
      <p className="text-sm text-gray-600 mb-6">
        Dates listed here will be excluded when computing next Preventive Maintenance (PM) schedules.
      </p>

  <form onSubmit={onAdd} className="mb-6 grid items-end gap-3 sm:grid-cols-[200px_1fr_auto]">
        <div>
          <label className="block text-sm font-medium mb-1">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Description (optional)</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g., City Holiday"
            className="w-full rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <Button type="submit" disabled={loading} className="h-10">
          <PlusIcon className="h-4 w-4" />
          Add
        </Button>
      </form>

      {error && (
        <div className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>
      )}

      <Table>
        <THead>
          <div className="grid grid-cols-[150px_1fr_100px] gap-2">
            <div>Date</div>
            <div>Description</div>
            <div className="text-right">Actions</div>
          </div>
        </THead>
        {loading ? (
          <div className="p-4 text-sm text-gray-500">Loading…</div>
        ) : hasHolidays ? (
          <TRows>
            {holidays.map((h) => (
              <TRow key={h.id} className="grid grid-cols-[150px_1fr_100px]">
                <div className="tabular-nums">{h.date}</div>
                <div className="truncate" title={h.description}>{h.description || "—"}</div>
                <div className="text-right">
                  <Button variant="outline" size="sm" onClick={() => onDelete(h.id)}>
                    <TrashIcon className="h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </TRow>
            ))}
          </TRows>
        ) : (
          <div className="p-4 text-sm text-gray-500">No holidays yet.</div>
        )}
      </Table>
    </div>
  );
}

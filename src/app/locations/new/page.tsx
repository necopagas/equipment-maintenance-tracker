"use client";

import { useState } from "react";
import { addDocument } from "@/lib/firestoreHelpers";
import type { Location } from "@/lib/types";
import Button from "@/components/ui/Button";
import Card, { CardBody, CardHeader } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";

export default function NewLocationPage() {
  const [form, setForm] = useState<Location>({ name: "", type: "", address: "", hasGenset: false });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const { notify } = useToast();

  function update<K extends keyof Location>(key: K, value: Location[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const payload: Location = {
        name: form.name.trim(),
        type: form.type?.trim() || undefined,
        address: form.address?.trim() || undefined,
        hasGenset: !!form.hasGenset,
      };
  await addDocument<Location>("locations", payload);
  setSuccess("Location saved.");
  notify({ variant: "success", title: "Saved", description: payload.name });
      setForm({ name: "", type: "", address: "", hasGenset: false });
    } catch (e: unknown) {
  const msg = e instanceof Error ? e.message : "Failed to save";
  setError(msg);
  notify({ variant: "error", title: "Save failed", description: msg });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl p-2 sm:p-4">
      <h1 className="mb-4 text-2xl font-semibold">New Location</h1>

      {error && <div className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-red-700">{error}</div>}
      {success && <div className="mb-4 rounded border border-green-200 bg-green-50 p-3 text-green-700">{success}</div>}

      <form onSubmit={onSubmit} className="grid gap-4">
        <Card>
          <CardHeader>Details</CardHeader>
          <CardBody>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Name" value={form.name} onChange={(e) => update("name", e.target.value)} required />
              <Input label="Type" placeholder="e.g., Clinic, Office" value={form.type || ""} onChange={(e) => update("type", e.target.value)} />
            </div>
            <div className="mt-4 flex items-center gap-2">
              <input id="hasGenset" type="checkbox" className="h-4 w-4" checked={!!form.hasGenset} onChange={(e) => update("hasGenset", e.target.checked)} />
              <label htmlFor="hasGenset" className="text-sm">Has Genset</label>
            </div>
            <div className="mt-4">
              <Textarea label="Address" rows={3} value={form.address || ""} onChange={(e) => update("address", e.target.value)} />
            </div>
          </CardBody>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save Location"}</Button>
        </div>
      </form>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { addDocument, getAllDocuments } from "@/lib/firestoreHelpers";
import type { Equipment, EquipmentStatus, Location } from "@/lib/types";
import Button from "@/components/ui/Button";
import Card, { CardBody, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";

const STATUS_OPTIONS: EquipmentStatus[] = [
  "Operational",
  "Under Repair",
  "Out of Service",
  "Decommissioned",
];

export default function NewEquipmentPage() {
  const [locations, setLocations] = useState<Array<{ id: string; name: string }>>([]);
  const [loadingLocations, setLoadingLocations] = useState(false);

  const [form, setForm] = useState<Equipment>({
    name: "",
    status: "Operational",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const { notify } = useToast();

  function update<K extends keyof Equipment>(key: K, value: Equipment[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function loadLocations() {
    setLoadingLocations(true);
    try {
      const rows = await getAllDocuments<Location>("locations");
      setLocations(rows.map((r) => ({ id: r.id!, name: r.name })));
    } catch {
      // ignore for now; form can still be used without location assignment
    } finally {
      setLoadingLocations(false);
    }
  }

  useEffect(() => {
    void loadLocations();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const payload: Equipment = {
        name: form.name.trim(),
        serialNumber: form.serialNumber?.trim() || undefined,
        brandModel: form.brandModel?.trim() || undefined,
        status: form.status,
        locationId: form.locationId || undefined,
        dateAcquired: form.dateAcquired || undefined,
        assetType: form.assetType?.trim() || undefined,
        pmFrequency: form.pmFrequency || undefined,
        lastPMDate: form.lastPMDate || undefined,
      };
  await addDocument<Equipment>("equipment", payload);
  setSuccess("Equipment saved.");
  notify({ variant: "success", title: "Saved", description: payload.name });
      setForm({ name: "", status: "Operational" });
    } catch (e: unknown) {
  const msg = e instanceof Error ? e.message : "Failed to save";
  setError(msg);
  notify({ variant: "error", title: "Save failed", description: msg });
    } finally {
      setSaving(false);
    }
  }

  const hasLocations = useMemo(() => locations.length > 0, [locations]);

  return (
    <div className="mx-auto max-w-3xl p-2 sm:p-4">
      <h1 className="mb-4 text-2xl font-semibold">New Equipment</h1>

      {error && <div className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-red-700">{error}</div>}
      {success && <div className="mb-4 rounded border border-green-200 bg-green-50 p-3 text-green-700">{success}</div>}

      <form onSubmit={onSubmit} className="grid gap-4">
        <Card>
          <CardHeader>Basic Info</CardHeader>
          <CardBody>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Name" value={form.name} onChange={(e) => update("name", e.target.value)} required />
              <Input label="Serial Number" value={form.serialNumber || ""} onChange={(e) => update("serialNumber", e.target.value)} />
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input label="Brand/Model" value={form.brandModel || ""} onChange={(e) => update("brandModel", e.target.value)} />
              <Select label="Status" value={form.status} onChange={(e) => update("status", e.target.value as EquipmentStatus)}>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>Placement and Dates</CardHeader>
          <CardBody>
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Location" value={form.locationId || ""} onChange={(e) => update("locationId", e.target.value || undefined)} disabled={!hasLocations || loadingLocations}>
                <option value="">Unassigned</option>
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </Select>
              <Input label="Date Acquired" type="date" value={form.dateAcquired || ""} onChange={(e) => update("dateAcquired", e.target.value)} />
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <Input label="Asset Type" placeholder="e.g., Genset, ACU" value={form.assetType || ""} onChange={(e) => update("assetType", e.target.value)} />
              <Input label="PM Frequency (days)" type="number" min={0} value={form.pmFrequency?.toString() || ""} onChange={(e) => update("pmFrequency", e.target.value ? parseInt(e.target.value) : undefined)} />
              <Input label="Last PM Date" type="date" value={form.lastPMDate || ""} onChange={(e) => update("lastPMDate", e.target.value)} />
            </div>
          </CardBody>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save Equipment"}</Button>
        </div>
      </form>
    </div>
  );
}

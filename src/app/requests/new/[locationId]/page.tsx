"use client";

import { use, useEffect, useState } from "react";
import { addDocument, getDocumentById, queryDocuments } from "@/lib/firestoreHelpers";
import type { Equipment, Location, RepairRequest } from "@/lib/types";
import Button from "@/components/ui/Button";
import Card, { CardBody, CardHeader } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";

export default function NewRequestPage({ params }: { params: Promise<{ locationId: string }> }) {
  const { locationId } = use(params);
  const [locationName, setLocationName] = useState<string>("");
  const [equipmentOptions, setEquipmentOptions] = useState<Array<{ id: string; name: string }>>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const { notify } = useToast();

  const [form, setForm] = useState<RepairRequest>({
    locationId,
    reportedBy: "",
    contactNumber: "",
    description: "",
    priority: "Medium",
    equipmentId: undefined,
    status: "New",
  });

  useEffect(() => {
    (async () => {
  const loc = await getDocumentById<Location>("locations", locationId);
  setLocationName((loc as (Location & { id: string }) | null)?.name || "");
      const eq = await queryDocuments<Equipment>("equipment", [{ column: "location_id", value: locationId }]);
      setEquipmentOptions((eq as Array<Equipment & { id: string }>).map((e) => ({ id: e.id!, name: e.name })));
    })();
  }, [locationId]);

  function update<K extends keyof RepairRequest>(key: K, value: RepairRequest[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const payload: RepairRequest = { ...form, createdAt: new Date().toISOString(), status: "New" };
  await addDocument<RepairRequest>("repair_requests", payload);
  setSuccess("Request submitted.");
  notify({ variant: "success", title: "Submitted" });
      setForm({ ...form, reportedBy: "", contactNumber: "", description: "", equipmentId: undefined });
    } catch (err) {
  const msg = err instanceof Error ? err.message : "Failed to submit request";
  setError(msg);
  notify({ variant: "error", title: "Submit failed", description: msg });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl p-2 sm:p-4">
      <h1 className="mb-2 text-2xl font-semibold">New Repair Request</h1>
      <div className="mb-4 text-sm text-gray-600">Location: <span className="font-medium">{locationName}</span></div>

      {error && <div className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-red-700">{error}</div>}
      {success && <div className="mb-4 rounded border border-green-200 bg-green-50 p-3 text-green-700">{success}</div>}

      <form onSubmit={onSubmit} className="grid gap-4">
        <Card>
          <CardHeader>Details</CardHeader>
          <CardBody>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Reported By" value={form.reportedBy} onChange={(e) => update("reportedBy", e.target.value)} required />
              <Input label="Contact Number" value={form.contactNumber || ""} onChange={(e) => update("contactNumber", e.target.value)} />
            </div>
            <div className="mt-4">
              <Textarea label="Description" rows={4} value={form.description} onChange={(e) => update("description", e.target.value)} required />
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Select label="Priority" value={form.priority} onChange={(e) => update("priority", e.target.value as RepairRequest["priority"])}>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </Select>
              <Select label="Equipment (optional)" value={form.equipmentId || ""} onChange={(e) => update("equipmentId", e.target.value || undefined)}>
                <option value="">Not specified</option>
                {equipmentOptions.map((o) => (
                  <option key={o.id} value={o.id}>{o.name}</option>
                ))}
              </Select>
            </div>
          </CardBody>
        </Card>
        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>{saving ? "Submitting…" : "Submit Request"}</Button>
        </div>
      </form>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { addDocument, getAllDocuments, updateDocument } from "@/lib/firestoreHelpers";
import type { Equipment, MaintenanceLog } from "@/lib/types";
import Button from "@/components/ui/Button";
import Card, { CardBody, CardHeader } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";

export default function NewLogPage() {
  const [equipment, setEquipment] = useState<Array<Equipment & { id: string }>>([]);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment & { id: string } | null>(null);

  const [form, setForm] = useState<MaintenanceLog>({
    equipmentId: "",
    serviceDate: new Date().toISOString().split("T")[0],
    maintenanceType: "Preventive",
    actionTaken: "",
    servicedBy: "",
    runHours: undefined,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const { notify } = useToast();

  useEffect(() => {
    (async () => {
      const rows = await getAllDocuments<Equipment>("equipment");
      setEquipment(rows as Array<Equipment & { id: string }>);
    })();
  }, []);

  useEffect(() => {
    const eq = equipment.find((e) => e.id === form.equipmentId) || null;
    setSelectedEquipment(eq);
  }, [form.equipmentId, equipment]);

  const isGenset = useMemo(() => selectedEquipment?.assetType?.toLowerCase() === "genset", [selectedEquipment]);

  function update<K extends keyof MaintenanceLog>(key: K, value: MaintenanceLog[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const payload: MaintenanceLog = { ...form };
      if (!payload.equipmentId) throw new Error("Please select equipment.");
      await addDocument<MaintenanceLog>("maintenance_logs", payload);

      // PM logic: if Preventive, update equipment.lastPMDate
      if (payload.maintenanceType === "Preventive") {
        await updateDocument<Equipment>("equipment", payload.equipmentId, { lastPMDate: payload.serviceDate } as Partial<Equipment>);
      }

  setSuccess("Log saved.");
  notify({ variant: "success", title: "Saved" });
      setForm({ ...form, actionTaken: "", servicedBy: "", runHours: undefined });
    } catch (err) {
  const msg = err instanceof Error ? err.message : "Failed to save log";
  setError(msg);
  notify({ variant: "error", title: "Save failed", description: msg });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl p-2 sm:p-4">
      <h1 className="mb-4 text-2xl font-semibold">New Maintenance Log</h1>
      {error && <div className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-red-700">{error}</div>}
      {success && <div className="mb-4 rounded border border-green-200 bg-green-50 p-3 text-green-700">{success}</div>}

      <form onSubmit={onSubmit} className="grid gap-4">
        <Card>
          <CardHeader>Details</CardHeader>
          <CardBody>
            <Select label="Equipment" value={form.equipmentId} onChange={(e) => update("equipmentId", e.target.value)} required>
              <option value="">Select equipment</option>
              {equipment.map((e) => (
                <option key={e.id!} value={e.id!}>{e.name}</option>
              ))}
            </Select>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input label="Service Date" type="date" value={form.serviceDate} onChange={(e) => update("serviceDate", e.target.value)} required />
              <Select label="Maintenance Type" value={form.maintenanceType} onChange={(e) => update("maintenanceType", e.target.value as MaintenanceLog["maintenanceType"])}>
                <option>Preventive</option>
                <option>Corrective</option>
              </Select>
            </div>
            <div className="mt-4 grid gap-4">
              <Textarea label="Action Taken" rows={3} value={form.actionTaken || ""} onChange={(e) => update("actionTaken", e.target.value)} />
              <Input label="Serviced By" value={form.servicedBy || ""} onChange={(e) => update("servicedBy", e.target.value)} />
              {isGenset && (
                <Input label="Run Hours (optional)" type="number" min={0} value={form.runHours?.toString() || ""} onChange={(e) => update("runHours", e.target.value ? parseInt(e.target.value) : undefined)} />
              )}
            </div>
          </CardBody>
        </Card>
        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save Log"}</Button>
        </div>
      </form>
    </div>
  );
}

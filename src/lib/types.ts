export type UUID = string;

export type Location = {
  id?: UUID;
  name: string;
  type?: string; // e.g., Clinic, Office, Warehouse
  address?: string;
  hasGenset?: boolean;
};

export type EquipmentStatus = "Operational" | "Under Repair" | "Out of Service" | "Decommissioned";

export type Equipment = {
  id?: UUID;
  name: string;
  serialNumber?: string;
  brandModel?: string;
  status: EquipmentStatus;
  locationId?: UUID; // FK -> locations.id
  dateAcquired?: string; // yyyy-mm-dd
  assetType?: string; // e.g., Genset, ACU, Water Pump
  pmFrequency?: number; // in days
  lastPMDate?: string; // yyyy-mm-dd
};

export type MaintenanceLog = {
  id?: UUID;
  equipmentId: UUID;
  serviceDate: string; // yyyy-mm-dd
  maintenanceType: "Preventive" | "Corrective" | "Status Change";
  actionTaken?: string;
  servicedBy?: string;
  runHours?: number; // genset only (optional)
};

export type RepairRequest = {
  id?: UUID;
  locationId: UUID;
  reportedBy: string;
  contactNumber?: string;
  description: string;
  priority: "Low" | "Medium" | "High";
  equipmentId?: UUID;
  status: "New" | "In Progress" | "Completed" | "Cancelled";
  createdAt?: string; // iso string
};

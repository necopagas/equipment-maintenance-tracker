type AnyRecord = Record<string, unknown>;

function copy<T extends AnyRecord>(obj: T) {
  return { ...obj } as T;
}

export function toDB(table: string, data: AnyRecord): AnyRecord {
  const d = copy(data);
  switch (table) {
    case "locations":
      return {
        id: d.id,
        name: d.name,
        type: d.type,
        address: d.address,
        has_genset: d.hasGenset,
      };
    case "equipment":
      return {
        id: d.id,
        name: d.name,
        serial_number: d.serialNumber,
        brand_model: d.brandModel,
        status: d.status,
        location_id: d.locationId,
        date_acquired: d.dateAcquired,
        asset_type: d.assetType,
        pm_frequency: d.pmFrequency,
        last_pm_date: d.lastPMDate,
      };
    case "maintenance_logs":
      return {
        id: d.id,
        equipment_id: d.equipmentId,
        service_date: d.serviceDate,
        maintenance_type: d.maintenanceType,
        action_taken: d.actionTaken,
        serviced_by: d.servicedBy,
        run_hours: d.runHours,
      };
    case "repair_requests":
      return {
        id: d.id,
        location_id: d.locationId,
        reported_by: d.reportedBy,
        contact_number: d.contactNumber,
        description: d.description,
        priority: d.priority,
        equipment_id: d.equipmentId,
        status: d.status,
        created_at: d.createdAt,
      };
    case "holidays":
      return d; // already aligned (date, description)
    default:
      return d;
  }
}

export function fromDB(table: string, row: AnyRecord): AnyRecord {
  const r = copy(row);
  switch (table) {
    case "locations":
      return {
        id: r.id,
        name: r.name,
        type: r.type,
        address: r.address,
        hasGenset: r.has_genset ?? r.hasGenset,
      };
    case "equipment":
      return {
        id: r.id,
        name: r.name,
        serialNumber: r.serial_number ?? r.serialNumber,
        brandModel: r.brand_model ?? r.brandModel,
        status: r.status,
        locationId: r.location_id ?? r.locationId,
        dateAcquired: r.date_acquired ?? r.dateAcquired,
        assetType: r.asset_type ?? r.assetType,
        pmFrequency: r.pm_frequency ?? r.pmFrequency,
        lastPMDate: r.last_pm_date ?? r.lastPMDate,
      };
    case "maintenance_logs":
      return {
        id: r.id,
        equipmentId: r.equipment_id ?? r.equipmentId,
        serviceDate: r.service_date ?? r.serviceDate,
        maintenanceType: r.maintenance_type ?? r.maintenanceType,
        actionTaken: r.action_taken ?? r.actionTaken,
        servicedBy: r.serviced_by ?? r.servicedBy,
        runHours: r.run_hours ?? r.runHours,
      };
    case "repair_requests":
      return {
        id: r.id,
        locationId: r.location_id ?? r.locationId,
        reportedBy: r.reported_by ?? r.reportedBy,
        contactNumber: r.contact_number ?? r.contactNumber,
        description: r.description,
        priority: r.priority,
        equipmentId: r.equipment_id ?? r.equipmentId,
        status: r.status,
        createdAt: r.created_at ?? r.createdAt,
      };
    case "holidays":
      return r; // (id, date, description)
    default:
      return r;
  }
}

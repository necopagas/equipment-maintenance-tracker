import { NextResponse } from "next/server";
import { addDocument, getAllDocuments } from "@/lib/firestoreHelpers";

export async function GET() {
  // If there is at least one location, do nothing (idempotent seed)
  const locations = await getAllDocuments<{ name: string }>("locations");
  let seeded = false;
  let locationId: string | undefined;

  if (locations.length === 0) {
    locationId = await addDocument("locations", {
      name: "Main Clinic",
      type: "Clinic",
      address: "123 Health St",
      hasGenset: true,
    });
    seeded = true;
  } else {
    locationId = locations[0]?.id;
  }

  // If there is at least one equipment, skip seeding equipment
  const equipment = await getAllDocuments<{ name: string }>("equipment");
  if (equipment.length === 0) {
    await addDocument("equipment", {
      name: "Generator A",
      status: "Operational",
      locationId,
      assetType: "Genset",
      pmFrequency: 30,
      lastPMDate: new Date().toISOString().split("T")[0],
    });
    seeded = true;
  }

  return NextResponse.json({ ok: true, seeded });
}

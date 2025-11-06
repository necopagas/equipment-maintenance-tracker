import { NextResponse } from "next/server";
import { fromTable, getSupabase } from "@/lib/supabase";

async function tableExists(_supabase: ReturnType<typeof getSupabase>, table: string) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (fromTable(table) as any).select("id").limit(1);
    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export async function GET() {
  const supabase = getSupabase();

  const checks = await Promise.all([
    tableExists(supabase, "holidays"),
    tableExists(supabase, "locations"),
    tableExists(supabase, "equipment"),
    tableExists(supabase, "maintenance_logs"),
    tableExists(supabase, "repair_requests"),
  ]);

  const [holidays, locations, equipment, maintenance_logs, repair_requests] = checks;

  const ok = holidays.ok && locations.ok && equipment.ok && maintenance_logs.ok && repair_requests.ok;

  return NextResponse.json({
    ok,
    tables: {
      holidays,
      locations,
      equipment,
      maintenance_logs,
      repair_requests,
    },
  });
}

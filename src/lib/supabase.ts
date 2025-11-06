import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let supabase: SupabaseClient | null = null;

// IMPORTANT: In client bundles, Next.js only replaces direct property access like
// process.env.NEXT_PUBLIC_*. Do not use bracket indexing here.
export function getSupabase(): SupabaseClient {
  if (supabase) return supabase;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error("Missing required env var: NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }

  supabase = createClient(url, anonKey, {
    auth: { persistSession: false },
  });
  return supabase;
}

export function getDbSchema(): string {
  const schema = (process.env.NEXT_PUBLIC_DB_SCHEMA || "public").trim();
  return schema.length === 0 ? "public" : schema;
}

export function fromTable<TableRow = Record<string, unknown>>(table: string) {
  const s = getSupabase();
  const schema = getDbSchema();
  const scoped = schema !== "public" ? (s as unknown as { schema: (name: string) => unknown }).schema(schema) : s;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  return (scoped as unknown as { from: <_T>(t: string) => unknown }).from<TableRow>(table);
}

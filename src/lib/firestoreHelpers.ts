import { fromTable } from "./supabase";
import { fromDB, toDB } from "./dbMap";

export type DocumentData = Record<string, unknown>;
export type WithOptionalId<T> = T & { id?: string };
export type WithId<T> = T & { id: string };

export async function addDocument<T extends DocumentData>(table: string, data: WithOptionalId<T>) {
  const payload = toDB(table, { ...data });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id: _omit, ...insertable } = (payload ?? {}) as Record<string, unknown>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: rows, error } = await (fromTable(table) as any)
    .insert(insertable as Record<string, unknown>)
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return (rows as { id: string }).id;
}

export async function getAllDocuments<T extends DocumentData>(table: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (fromTable(table) as any).select("*");
  if (error) throw new Error(error.message);
  const mapped = (data || []).map((row: unknown) => fromDB(table, row as Record<string, unknown>));
  return mapped as Array<WithId<T>>;
}

export async function updateDocument<T extends DocumentData>(table: string, id: string, data: Partial<T>) {
  const payload = toDB(table, { ...data });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id: _omit, ...updatable } = (payload ?? {}) as Record<string, unknown>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (fromTable(table) as any)
    .update(updatable as Record<string, unknown>)
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteDocument(table: string, id: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (fromTable(table) as any).delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function resolveName(table: string, id: string, field: string = "name") {
  if (!id) {
    return null;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (fromTable(table) as any).select(field).eq("id", id).single();
  if (error || !data) return null;
  const value = (data as unknown as Record<string, unknown>)[field];
  return typeof value === "string" ? value : null;
}

export async function getDocumentById<T extends DocumentData>(table: string, id: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (fromTable(table) as any).select("*").eq("id", id).single();
  if (error || !data) return null;
  return fromDB(table, data) as (T & { id: string });
}

type EqFilter = { column: string; value: unknown };
export async function queryDocuments<T extends DocumentData>(table: string, filters: EqFilter[] = []) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query = (fromTable(table) as any).select("*");
  for (const f of filters) {
    const v = f.value as string | number | boolean | null;
    query = query.eq(f.column, v);
  }
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  const mapped = (data || []).map((row: unknown) => fromDB(table, row as Record<string, unknown>));
  return mapped as Array<T & { id: string }>;
}

// CONTROLADOR: lógica de bitácora (solo lectura)

import { getDb } from "../lib/db";
import type { Bitacora } from "../models/tablas";

export async function listarBitacora(): Promise<Bitacora[]> {
  const { data, error } = await getDb()
    .from("bitacora")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error(error.message);
  return data ?? [];
}

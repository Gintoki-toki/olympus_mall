// Registro de acciones en la bitácora (tabla bitacora)

import { getDb } from "./db";

export async function registrarAccion(
  accion: string,
  detalle: string,
  usuario = "propietario"
): Promise<void> {
  try {
    const { error } = await getDb()
      .from("bitacora")
      .insert({ accion, detalle, usuario });
    if (error) console.error("Bitácora:", error.message);
  } catch (e) {
    console.error("Bitácora:", e);
  }
}

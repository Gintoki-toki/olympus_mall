// CONTROLADOR: lógica de movimientos financieros

import { getDb } from "../lib/db";
import { registrarAccion } from "../lib/auditoria";
import type { Movimiento } from "../models/tablas";

export async function listarMovimientos(): Promise<Movimiento[]> {
  const { data, error } = await getDb()
    .from("movimientos")
    .select("*")
    .order("fecha", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export type DatosMovimiento = {
  tipo: string;
  concepto: string;
  monto: string;
  fecha: string;
  categoria: string;
};

export function validarMovimiento(d: DatosMovimiento): string {
  if (d.tipo === "") return "El tipo es obligatorio";
  if (d.concepto.trim() === "") return "El concepto es obligatorio";
  if (d.monto === "" || Number(d.monto) <= 0)
    return "El monto debe ser mayor que cero";
  if (d.fecha === "") return "La fecha es obligatoria";
  return "";
}

export async function crearMovimiento(d: DatosMovimiento): Promise<string> {
  const error = validarMovimiento(d);
  if (error !== "") return error;

  const { error: dbError } = await getDb()
    .from("movimientos")
    .insert({
      tipo: d.tipo,
      concepto: d.concepto.trim(),
      monto: Number(d.monto),
      fecha: d.fecha,
      categoria: d.categoria.trim() || null,
    });
  if (dbError) return "No se pudo registrar el movimiento";

  await registrarAccion("Registrar movimiento", `${d.tipo}: ${d.concepto.trim()}`);
  return "";
}

export async function eliminarMovimiento(id: string): Promise<string> {
  const { error } = await getDb().from("movimientos").delete().eq("id", id);
  if (error) return "No se pudo eliminar el movimiento";

  await registrarAccion("Eliminar movimiento", `Movimiento ${id}`);
  return "";
}

// CONTROLADOR: lógica de contratos

import { getDb } from "../lib/db";
import { registrarAccion } from "../lib/auditoria";
import type { Contrato } from "../models/tablas";

export type ContratoConDetalles = Contrato & {
  inquilinos: { nombre: string } | null;
  locales: { codigo: string } | null;
};

export async function listarContratos(): Promise<ContratoConDetalles[]> {
  const { data, error } = await getDb()
    .from("contratos")
    .select("*, inquilinos(nombre), locales(codigo)")
    .order("fecha_inicio", { ascending: false });
  if (error) throw new Error(error.message);
  return (data as ContratoConDetalles[]) ?? [];
}

export async function listarInquilinosParaSeleccion() {
  const { data, error } = await getDb().from("inquilinos").select("id, nombre");
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function listarLocalesParaSeleccion() {
  const { data, error } = await getDb()
    .from("locales")
    .select("id, codigo, estado");
  if (error) throw new Error(error.message);
  return data ?? [];
}

export type DatosContrato = {
  inquilino_id: string;
  local_id: string;
  fecha_inicio: string;
  fecha_fin: string;
  monto_mensual: string;
  dia_pago: string;
  estado: string;
};

export function validarContrato(d: DatosContrato): string {
  if (d.inquilino_id === "") return "Debe elegir un inquilino";
  if (d.fecha_inicio === "") return "La fecha de inicio es obligatoria";
  if (d.fecha_fin === "") return "La fecha de fin es obligatoria";
  if (d.fecha_fin <= d.fecha_inicio) return "La fecha de fin debe ser posterior a la de inicio";
  if (d.monto_mensual === "" || Number(d.monto_mensual) <= 0)
    return "El monto mensual debe ser mayor que cero";
  if (d.estado === "") return "El estado es obligatorio";
  return "";
}

export async function crearContrato(d: DatosContrato): Promise<string> {
  const error = validarContrato(d);
  if (error !== "") return error;

  const { error: dbError } = await getDb()
    .from("contratos")
    .insert({
      inquilino_id: d.inquilino_id,
      local_id: d.local_id || null,
      fecha_inicio: d.fecha_inicio,
      fecha_fin: d.fecha_fin,
      monto_mensual: Number(d.monto_mensual),
      dia_pago: Number(d.dia_pago),
      estado: d.estado,
    });
  if (dbError) return "No se pudo crear el contrato";

  await registrarAccion("Crear contrato", `Contrato para ${d.inquilino_id}`);
  return "";
}

export async function actualizarContrato(id: string, d: DatosContrato): Promise<string> {
  const error = validarContrato(d);
  if (error !== "") return error;

  const { error: dbError } = await getDb()
    .from("contratos")
    .update({
      inquilino_id: d.inquilino_id,
      local_id: d.local_id || null,
      fecha_inicio: d.fecha_inicio,
      fecha_fin: d.fecha_fin,
      monto_mensual: Number(d.monto_mensual),
      dia_pago: Number(d.dia_pago),
      estado: d.estado,
    })
    .eq("id", id);
  if (dbError) return "No se pudo actualizar el contrato";

  await registrarAccion("Actualizar contrato", `Contrato ${id}`);
  return "";
}

export async function eliminarContrato(id: string): Promise<string> {
  const { error } = await getDb().from("contratos").delete().eq("id", id);
  if (error) return "No se pudo eliminar el contrato";

  await registrarAccion("Eliminar contrato", `Contrato ${id}`);
  return "";
}

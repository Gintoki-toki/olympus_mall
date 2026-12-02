// CONTROLADOR: lógica de pagos

import { getDb } from "../lib/db";
import { registrarAccion } from "../lib/auditoria";
import type { Pago } from "../models/tablas";

export type PagoConContrato = Pago & {
  contratos: {
    inquilinos: { nombre: string } | null;
    locales: { codigo: string } | null;
  } | null;
};

export async function listarPagos(): Promise<PagoConContrato[]> {
  const { data, error } = await getDb()
    .from("pagos")
    .select(
      "*, contratos(inquilinos(nombre), locales(codigo))"
    )
    .order("fecha_vencimiento", { ascending: false });
  if (error) throw new Error(error.message);
  return (data as unknown as PagoConContrato[]) ?? [];
}

export async function listarPagosDeContrato(contratoId: string): Promise<Pago[]> {
  const { data, error } = await getDb()
    .from("pagos")
    .select("*")
    .eq("contrato_id", contratoId)
    .order("fecha_vencimiento");
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function listarContratosParaSeleccion() {
  const { data, error } = await getDb()
    .from("contratos")
    .select("id, inquilinos(nombre), locales(codigo)");
  if (error) throw new Error(error.message);
  return ((data ?? []) as unknown as { id: string; inquilinos: { nombre: string } | null; locales: { codigo: string } | null }[]);
}

export type DatosPago = {
  contrato_id: string;
  fecha_vencimiento: string;
  fecha_pago: string;
  monto: string;
  estado: string;
  metodo_pago: string;
  referencia: string;
};

export function validarPago(d: DatosPago): string {
  if (d.contrato_id === "") return "Debe elegir un contrato";
  if (d.fecha_vencimiento === "") return "La fecha de vencimiento es obligatoria";
  if (d.monto === "" || Number(d.monto) <= 0)
    return "El monto debe ser mayor que cero";
  if (d.estado === "") return "El estado es obligatorio";
  if (d.estado === "pagado" && d.fecha_pago === "")
    return "Un pago marcado como pagado necesita fecha de pago";
  return "";
}

export async function crearPago(d: DatosPago): Promise<string> {
  const error = validarPago(d);
  if (error !== "") return error;

  const { error: dbError } = await getDb()
    .from("pagos")
    .insert({
      contrato_id: d.contrato_id,
      fecha_vencimiento: d.fecha_vencimiento,
      fecha_pago: d.fecha_pago || null,
      monto: Number(d.monto),
      estado: d.estado,
      metodo_pago: d.metodo_pago.trim() || null,
      referencia: d.referencia.trim() || null,
    });
  if (dbError) return "No se pudo crear el pago";

  await registrarAccion("Registrar pago", `Pago de ${d.monto}`);
  return "";
}

export async function actualizarPago(id: string, d: DatosPago): Promise<string> {
  const error = validarPago(d);
  if (error !== "") return error;

  const { error: dbError } = await getDb()
    .from("pagos")
    .update({
      contrato_id: d.contrato_id,
      fecha_vencimiento: d.fecha_vencimiento,
      fecha_pago: d.fecha_pago || null,
      monto: Number(d.monto),
      estado: d.estado,
      metodo_pago: d.metodo_pago.trim() || null,
      referencia: d.referencia.trim() || null,
    })
    .eq("id", id);
  if (dbError) return "No se pudo actualizar el pago";

  await registrarAccion("Actualizar pago", `Pago ${id}`);
  return "";
}

export async function eliminarPago(id: string): Promise<string> {
  const { error } = await getDb().from("pagos").delete().eq("id", id);
  if (error) return "No se pudo eliminar el pago";

  await registrarAccion("Eliminar pago", `Pago ${id}`);
  return "";
}

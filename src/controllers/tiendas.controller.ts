// CONTROLADOR: lógica de tiendas

import { getDb } from "../lib/db";
import { registrarAccion } from "../lib/auditoria";
import type { Tienda } from "../models/tablas";

export type TiendaConDetalles = Tienda & {
  inquilinos: { nombre: string } | null;
  locales: { codigo: string } | null;
};

export async function listarTiendas(): Promise<TiendaConDetalles[]> {
  const { data, error } = await getDb()
    .from("tiendas")
    .select("*, inquilinos(nombre), locales(codigo)")
    .order("nombre");
  if (error) throw new Error(error.message);
  return (data as TiendaConDetalles[]) ?? [];
}

export async function listarInquilinosParaSeleccion() {
  const { data, error } = await getDb().from("inquilinos").select("id, nombre");
  if (error) throw new Error(error.message);
  return data ?? [];
}

export type DatosTienda = {
  inquilino_id: string;
  local_id: string;
  nombre: string;
  categoria: string;
};

export function validarTienda(d: DatosTienda): string {
  if (d.nombre.trim() === "") return "El nombre es obligatorio";
  if (d.inquilino_id === "") return "Debe elegir un inquilino";
  return "";
}

export async function crearTienda(d: DatosTienda): Promise<string> {
  const error = validarTienda(d);
  if (error !== "") return error;

  const { error: dbError } = await getDb()
    .from("tiendas")
    .insert({
      inquilino_id: d.inquilino_id,
      local_id: d.local_id || null,
      nombre: d.nombre.trim(),
      categoria: d.categoria.trim() || null,
    });
  if (dbError) return "No se pudo crear la tienda";

  await registrarAccion("Crear tienda", `Tienda: ${d.nombre.trim()}`);
  return "";
}

export async function actualizarTienda(id: string, d: DatosTienda): Promise<string> {
  const error = validarTienda(d);
  if (error !== "") return error;

  const { error: dbError } = await getDb()
    .from("tiendas")
    .update({
      inquilino_id: d.inquilino_id,
      local_id: d.local_id || null,
      nombre: d.nombre.trim(),
      categoria: d.categoria.trim() || null,
    })
    .eq("id", id);
  if (dbError) return "No se pudo actualizar la tienda";

  await registrarAccion("Actualizar tienda", `Tienda: ${d.nombre.trim()}`);
  return "";
}

export async function eliminarTienda(id: string, nombre: string): Promise<string> {
  const { error } = await getDb().from("tiendas").delete().eq("id", id);
  if (error) return "No se pudo eliminar la tienda (¿tiene productos asociados?)";

  await registrarAccion("Eliminar tienda", `Tienda: ${nombre}`);
  return "";
}

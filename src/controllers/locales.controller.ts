// CONTROLADOR: lógica de locales

import { getDb } from "../lib/db";
import { registrarAccion } from "../lib/auditoria";
import type { Local, Zona } from "../models/tablas";

export type LocalConZona = Local & { zonas: { nombre: string } | null };

export async function listarLocales(): Promise<LocalConZona[]> {
  const { data, error } = await getDb()
    .from("locales")
    .select("*, zonas(nombre)")
    .order("codigo");
  if (error) throw new Error(error.message);
  return (data as LocalConZona[]) ?? [];
}

export async function listarZonasParaSeleccion() {
  const { data, error } = await getDb().from("zonas").select("id, nombre");
  if (error) throw new Error(error.message);
  return (data ?? []) as { id: string; nombre: string }[];
}

export type DatosLocal = {
  zona_id: string;
  codigo: string;
  nombre: string;
  nivel: string;
  area_m2: string;
  estado: string;
};

export function validarLocal(d: DatosLocal): string {
  if (d.codigo.trim() === "") return "El código es obligatorio";
  if (d.estado === "") return "El estado es obligatorio";
  return "";
}

export async function crearLocal(d: DatosLocal): Promise<string> {
  const error = validarLocal(d);
  if (error !== "") return error;

  const { error: dbError } = await getDb()
    .from("locales")
    .insert({
      zona_id: d.zona_id || null,
      codigo: d.codigo.trim(),
      nombre: d.nombre.trim() || null,
      nivel: d.nivel.trim() || null,
      area_m2: d.area_m2 ? Number(d.area_m2) : null,
      estado: d.estado,
    });
  if (dbError) return "No se pudo crear el local (¿código repetido?)";

  await registrarAccion("Crear local", `Local: ${d.codigo.trim()}`);
  return "";
}

export async function actualizarLocal(id: string, d: DatosLocal): Promise<string> {
  const error = validarLocal(d);
  if (error !== "") return error;

  const { error: dbError } = await getDb()
    .from("locales")
    .update({
      zona_id: d.zona_id || null,
      codigo: d.codigo.trim(),
      nombre: d.nombre.trim() || null,
      nivel: d.nivel.trim() || null,
      area_m2: d.area_m2 ? Number(d.area_m2) : null,
      estado: d.estado,
    })
    .eq("id", id);
  if (dbError) return "No se pudo actualizar el local (¿código repetido?)";

  await registrarAccion("Actualizar local", `Local: ${d.codigo.trim()}`);
  return "";
}

export async function eliminarLocal(id: string, codigo: string): Promise<string> {
  const { error } = await getDb().from("locales").delete().eq("id", id);
  if (error) return "No se pudo eliminar el local (¿tiene contratos o tiendas asociadas?)";

  await registrarAccion("Eliminar local", `Local: ${codigo}`);
  return "";
}

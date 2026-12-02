// CONTROLADOR: lógica de zonas (leer, crear, actualizar, eliminar)

import { getDb } from "../lib/db";
import { registrarAccion } from "../lib/auditoria";
import type { Zona } from "../models/tablas";

export async function listarZonas(): Promise<Zona[]> {
  const { data, error } = await getDb()
    .from("zonas")
    .select("*")
    .order("nombre");
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function crearZona(nombre: string, descripcion: string): Promise<string> {
  if (nombre.trim() === "") return "El nombre es obligatorio";

  const { error } = await getDb()
    .from("zonas")
    .insert({ nombre: nombre.trim(), descripcion: descripcion.trim() || null });
  if (error) return "No se pudo crear la zona";

  await registrarAccion("Crear zona", `Zona: ${nombre.trim()}`);
  return "";
}

export async function actualizarZona(
  id: string,
  nombre: string,
  descripcion: string
): Promise<string> {
  if (nombre.trim() === "") return "El nombre es obligatorio";

  const { error } = await getDb()
    .from("zonas")
    .update({ nombre: nombre.trim(), descripcion: descripcion.trim() || null })
    .eq("id", id);
  if (error) return "No se pudo actualizar la zona";

  await registrarAccion("Actualizar zona", `Zona: ${nombre.trim()}`);
  return "";
}

export async function eliminarZona(id: string, nombre: string): Promise<string> {
  const { error } = await getDb().from("zonas").delete().eq("id", id);
  if (error) return "No se pudo eliminar la zona (¿tiene locales asociados?)";

  await registrarAccion("Eliminar zona", `Zona: ${nombre}`);
  return "";
}

// CONTROLADOR: lógica de inquilinos

import { getDb } from "../lib/db";
import { registrarAccion } from "../lib/auditoria";
import type { Inquilino } from "../models/tablas";

export async function listarInquilinos(): Promise<Inquilino[]> {
  const { data, error } = await getDb()
    .from("inquilinos")
    .select("*")
    .order("nombre");
  if (error) throw new Error(error.message);
  return data ?? [];
}

export type DatosInquilino = {
  nombre: string;
  documento: string;
  telefono: string;
  email: string;
  direccion: string;
};

export function validarInquilino(d: DatosInquilino): string {
  if (d.nombre.trim() === "") return "El nombre es obligatorio";
  return "";
}

export async function crearInquilino(d: DatosInquilino): Promise<string> {
  const error = validarInquilino(d);
  if (error !== "") return error;

  const { error: dbError } = await getDb()
    .from("inquilinos")
    .insert({
      nombre: d.nombre.trim(),
      documento: d.documento.trim() || null,
      telefono: d.telefono.trim() || null,
      email: d.email.trim() || null,
      direccion: d.direccion.trim() || null,
    });
  if (dbError) return "No se pudo crear el inquilino";

  await registrarAccion("Crear inquilino", `Inquilino: ${d.nombre.trim()}`);
  return "";
}

export async function actualizarInquilino(
  id: string,
  d: DatosInquilino
): Promise<string> {
  const error = validarInquilino(d);
  if (error !== "") return error;

  const { error: dbError } = await getDb()
    .from("inquilinos")
    .update({
      nombre: d.nombre.trim(),
      documento: d.documento.trim() || null,
      telefono: d.telefono.trim() || null,
      email: d.email.trim() || null,
      direccion: d.direccion.trim() || null,
    })
    .eq("id", id);
  if (dbError) return "No se pudo actualizar el inquilino";

  await registrarAccion("Actualizar inquilino", `Inquilino: ${d.nombre.trim()}`);
  return "";
}

export async function eliminarInquilino(id: string, nombre: string): Promise<string> {
  const { error } = await getDb().from("inquilinos").delete().eq("id", id);
  if (error) return "No se pudo eliminar el inquilino (¿tiene contratos o tiendas asociadas?)";

  await registrarAccion("Eliminar inquilino", `Inquilino: ${nombre}`);
  return "";
}

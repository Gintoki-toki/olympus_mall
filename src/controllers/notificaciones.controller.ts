// CONTROLADOR: lógica de notificaciones

import { getDb } from "../lib/db";
import { registrarAccion } from "../lib/auditoria";
import type { Notificacion } from "../models/tablas";

export async function listarNotificaciones(): Promise<Notificacion[]> {
  const { data, error } = await getDb()
    .from("notificaciones")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function contarNoLeidas(): Promise<number> {
  const { count, error } = await getDb()
    .from("notificaciones")
    .select("id", { count: "exact", head: true })
    .eq("leida", false);
  if (error) return 0;
  return count ?? 0;
}

export type DatosNotificacion = {
  titulo: string;
  mensaje: string;
  tipo: string;
};

export function validarNotificacion(d: DatosNotificacion): string {
  if (d.titulo.trim() === "") return "El título es obligatorio";
  if (d.tipo === "") return "El tipo es obligatorio";
  return "";
}

export async function crearNotificacion(d: DatosNotificacion): Promise<string> {
  const error = validarNotificacion(d);
  if (error !== "") return error;

  const { error: dbError } = await getDb()
    .from("notificaciones")
    .insert({
      titulo: d.titulo.trim(),
      mensaje: d.mensaje.trim() || null,
      tipo: d.tipo,
    });
  if (dbError) return "No se pudo crear la notificación";

  await registrarAccion("Crear notificación", `Título: ${d.titulo.trim()}`);
  return "";
}

export async function marcarLeida(id: string, leida: boolean): Promise<string> {
  const { error } = await getDb()
    .from("notificaciones")
    .update({ leida })
    .eq("id", id);
  if (error) return "No se pudo actualizar la notificación";
  return "";
}

export async function eliminarNotificacion(id: string): Promise<string> {
  const { error } = await getDb().from("notificaciones").delete().eq("id", id);
  if (error) return "No se pudo eliminar la notificación";
  return "";
}

// CONTROLADOR: lógica de documentos de inquilinos

import { getDb } from "../lib/db";
import { registrarAccion } from "../lib/auditoria";
import type { Documento } from "../models/tablas";

export async function listarDocumentosDeInquilino(
  inquilinoId: string
): Promise<Documento[]> {
  const { data, error } = await getDb()
    .from("documentos")
    .select("*")
    .eq("inquilino_id", inquilinoId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export type DatosDocumento = {
  titulo: string;
  tipo: string;
  url: string;
  vence: string;
};

export function validarDocumento(d: DatosDocumento): string {
  if (d.titulo.trim() === "") return "El título es obligatorio";
  return "";
}

export async function crearDocumento(
  inquilinoId: string,
  d: DatosDocumento
): Promise<string> {
  const error = validarDocumento(d);
  if (error !== "") return error;

  const { error: dbError } = await getDb()
    .from("documentos")
    .insert({
      inquilino_id: inquilinoId,
      titulo: d.titulo.trim(),
      tipo: d.tipo.trim() || null,
      url: d.url.trim() || null,
      vence: d.vence || null,
    });
  if (dbError) return "No se pudo guardar el documento";

  await registrarAccion("Agregar documento", `Documento: ${d.titulo.trim()}`);
  return "";
}

export async function eliminarDocumento(id: string, titulo: string): Promise<string> {
  const { error } = await getDb().from("documentos").delete().eq("id", id);
  if (error) return "No se pudo eliminar el documento";

  await registrarAccion("Eliminar documento", `Documento: ${titulo}`);
  return "";
}

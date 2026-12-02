// CONTROLADOR: lógica de productos

import { getDb } from "../lib/db";
import { registrarAccion } from "../lib/auditoria";
import type { Producto } from "../models/tablas";

export type ProductoConTienda = Producto & {
  tiendas: { nombre: string } | null;
};

export async function listarProductos(): Promise<ProductoConTienda[]> {
  const { data, error } = await getDb()
    .from("productos")
    .select("*, tiendas(nombre)")
    .order("nombre");
  if (error) throw new Error(error.message);
  return (data as ProductoConTienda[]) ?? [];
}

export async function listarTiendasParaSeleccion() {
  const { data, error } = await getDb().from("tiendas").select("id, nombre");
  if (error) throw new Error(error.message);
  return data ?? [];
}

export type DatosProducto = {
  tienda_id: string;
  nombre: string;
  sku: string;
  precio: string;
  stock: string;
};

export function validarProducto(d: DatosProducto): string {
  if (d.tienda_id === "") return "Debe elegir una tienda";
  if (d.nombre.trim() === "") return "El nombre es obligatorio";
  if (d.precio === "" || Number(d.precio) < 0) return "El precio no es válido";
  if (d.stock === "" || Number(d.stock) < 0) return "El stock no es válido";
  return "";
}

export async function crearProducto(d: DatosProducto): Promise<string> {
  const error = validarProducto(d);
  if (error !== "") return error;

  const { error: dbError } = await getDb()
    .from("productos")
    .insert({
      tienda_id: d.tienda_id,
      nombre: d.nombre.trim(),
      sku: d.sku.trim() || null,
      precio: Number(d.precio),
      stock: Number(d.stock),
    });
  if (dbError) return "No se pudo crear el producto";

  await registrarAccion("Crear producto", `Producto: ${d.nombre.trim()}`);
  return "";
}

export async function actualizarProducto(id: string, d: DatosProducto): Promise<string> {
  const error = validarProducto(d);
  if (error !== "") return error;

  const { error: dbError } = await getDb()
    .from("productos")
    .update({
      tienda_id: d.tienda_id,
      nombre: d.nombre.trim(),
      sku: d.sku.trim() || null,
      precio: Number(d.precio),
      stock: Number(d.stock),
    })
    .eq("id", id);
  if (dbError) return "No se pudo actualizar el producto";

  await registrarAccion("Actualizar producto", `Producto: ${d.nombre.trim()}`);
  return "";
}

export async function eliminarProducto(id: string, nombre: string): Promise<string> {
  const { error } = await getDb().from("productos").delete().eq("id", id);
  if (error) return "No se pudo eliminar el producto";

  await registrarAccion("Eliminar producto", `Producto: ${nombre}`);
  return "";
}

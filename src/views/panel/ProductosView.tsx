"use client";

// VISTA: listado y gestión de productos

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import {
  listarProductos, listarTiendasParaSeleccion, crearProducto,
  actualizarProducto, eliminarProducto, type DatosProducto,
} from "../../controllers/productos.controller";
import { formatearDinero } from "../../lib/fechas";
import { Boton, Campo, Seleccion, Modal, Aviso, Vacio } from "../componentes/ui";

const FORMULARIO_VACIO: DatosProducto = {
  tienda_id: "", nombre: "", sku: "", precio: "", stock: "0",
};

export default function ProductosView() {
  const [productos, setProductos] = useState<Awaited<ReturnType<typeof listarProductos>>>([]);
  const [tiendas, setTiendas] = useState<{ id: string; nombre: string }[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [form, setForm] = useState<DatosProducto>(FORMULARIO_VACIO);
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    try {
      const [ps, ts] = await Promise.all([listarProductos(), listarTiendasParaSeleccion()]);
      setProductos(ps);
      setTiendas(ts);
    } catch (e) {
      setErrorCarga(e instanceof Error ? e.message : "Error al cargar");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => { cargar(); }, []);

  function abrirCrear() {
    setEditandoId(null);
    setForm(FORMULARIO_VACIO);
    setMensaje("");
    setModalAbierto(true);
  }

  function abrirEditar(p: (typeof productos)[number]) {
    setEditandoId(p.id);
    setForm({
      tienda_id: p.tienda_id,
      nombre: p.nombre,
      sku: p.sku ?? "",
      precio: String(p.precio),
      stock: String(p.stock),
    });
    setMensaje("");
    setModalAbierto(true);
  }

  async function guardar() {
    setGuardando(true);
    setMensaje("");
    const error = editandoId
      ? await actualizarProducto(editandoId, form)
      : await crearProducto(form);
    setGuardando(false);
    if (error === "") {
      setModalAbierto(false);
      cargar();
    } else {
      setMensaje(error);
    }
  }

  async function eliminar(p: (typeof productos)[number]) {
    if (!confirm(`¿Eliminar el producto "${p.nombre}"?`)) return;
    const error = await eliminarProducto(p.id, p.nombre);
    if (error !== "") alert(error);
    cargar();
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Productos</h1>
          <p className="text-sm text-slate-500">Inventario de las tiendas del mall</p>
        </div>
        <Boton onClick={abrirCrear}><Plus className="h-4 w-4" /> Nuevo producto</Boton>
      </div>

      {errorCarga !== "" && <Aviso tipo="error" mensaje={errorCarga} />}

      {cargando ? (
        <p className="py-12 text-center text-sm text-slate-500">Cargando…</p>
      ) : productos.length === 0 ? (
        <Vacio mensaje="Aún no hay productos registrados."
          accion={<Boton onClick={abrirCrear}><Plus className="h-4 w-4" /> Crear el primero</Boton>} />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Producto</th>
                <th className="hidden px-4 py-3 text-left font-medium text-slate-500 md:table-cell">Tienda</th>
                <th className="hidden px-4 py-3 text-left font-medium text-slate-500 sm:table-cell">SKU</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Precio</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Stock</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {productos.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{p.nombre}</td>
                  <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{p.tiendas?.nombre ?? "—"}</td>
                  <td className="hidden px-4 py-3 text-slate-600 sm:table-cell">{p.sku || "—"}</td>
                  <td className="px-4 py-3 text-slate-900">{formatearDinero(p.precio)}</td>
                  <td className={`px-4 py-3 font-medium ${p.stock === 0 ? "text-red-600" : p.stock < 10 ? "text-amber-600" : "text-slate-600"}`}>
                    {p.stock}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => abrirEditar(p)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Editar"><Pencil className="h-4 w-4" /></button>
                      <button onClick={() => eliminar(p)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Eliminar"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal titulo={editandoId ? "Editar producto" : "Nuevo producto"} abierto={modalAbierto} onCerrar={() => setModalAbierto(false)}>
        <div className="space-y-4">
          <Aviso tipo="error" mensaje={mensaje} />
          <Seleccion
            etiqueta="Tienda"
            value={form.tienda_id}
            onChange={(v) => setForm({ ...form, tienda_id: v })}
            requerido
            opciones={[{ valor: "", texto: "— Elegir —" }, ...tiendas.map((t) => ({ valor: t.id, texto: t.nombre }))]}
          />
          <Campo etiqueta="Nombre" value={form.nombre} onChange={(v) => setForm({ ...form, nombre: v })} requerido placeholder="Nombre del producto" />
          <div className="grid gap-4 sm:grid-cols-3">
            <Campo etiqueta="SKU" value={form.sku} onChange={(v) => setForm({ ...form, sku: v })} placeholder="ABC-123" />
            <Campo etiqueta="Precio" value={form.precio} onChange={(v) => setForm({ ...form, precio: v })} tipo="number" requerido placeholder="19.99" />
            <Campo etiqueta="Stock" value={form.stock} onChange={(v) => setForm({ ...form, stock: v })} tipo="number" requerido />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Boton variante="secundario" onClick={() => setModalAbierto(false)}>Cancelar</Boton>
            <Boton onClick={guardar} disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</Boton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

"use client";

// VISTA: listado y gestión de locales

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import {
  listarLocales, listarZonasParaSeleccion, crearLocal,
  actualizarLocal, eliminarLocal, type DatosLocal,
} from "../../controllers/locales.controller";
import { Boton, Campo, Seleccion, Tarjeta, Modal, Aviso, Vacio, Etiqueta } from "../componentes/ui";

const COLOR_ESTADO: Record<string, "verde" | "azul" | "amarillo"> = {
  disponible: "verde",
  ocupado: "azul",
  mantenimiento: "amarillo",
};

const FORMULARIO_VACIO: DatosLocal = {
  zona_id: "", codigo: "", nombre: "", nivel: "", area_m2: "", estado: "disponible",
};

export default function LocalesView() {
  const [locales, setLocales] = useState<Awaited<ReturnType<typeof listarLocales>>>([]);
  const [zonas, setZonas] = useState<{ id: string; nombre: string }[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [form, setForm] = useState<DatosLocal>(FORMULARIO_VACIO);
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    try {
      const [ls, zs] = await Promise.all([listarLocales(), listarZonasParaSeleccion()]);
      setLocales(ls);
      setZonas(zs);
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

  function abrirEditar(l: (typeof locales)[number]) {
    setEditandoId(l.id);
    setForm({
      zona_id: l.zona_id ?? "",
      codigo: l.codigo,
      nombre: l.nombre ?? "",
      nivel: l.nivel ?? "",
      area_m2: l.area_m2 != null ? String(l.area_m2) : "",
      estado: l.estado,
    });
    setMensaje("");
    setModalAbierto(true);
  }

  async function guardar() {
    setGuardando(true);
    setMensaje("");
    const error = editandoId
      ? await actualizarLocal(editandoId, form)
      : await crearLocal(form);
    setGuardando(false);
    if (error === "") {
      setModalAbierto(false);
      cargar();
    } else {
      setMensaje(error);
    }
  }

  async function eliminar(l: (typeof locales)[number]) {
    if (!confirm(`¿Eliminar el local "${l.codigo}"?`)) return;
    const error = await eliminarLocal(l.id, l.codigo);
    if (error !== "") alert(error);
    cargar();
  }

  const opcionesZonas = [
    { valor: "", texto: "— Sin zona —" },
    ...zonas.map((z) => ({ valor: z.id, texto: z.nombre })),
  ];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Locales</h1>
          <p className="text-sm text-slate-500">Unidades comerciales disponibles para alquilar</p>
        </div>
        <Boton onClick={abrirCrear}><Plus className="h-4 w-4" /> Nuevo local</Boton>
      </div>

      {errorCarga !== "" && <Aviso tipo="error" mensaje={errorCarga} />}

      {cargando ? (
        <p className="py-12 text-center text-sm text-slate-500">Cargando…</p>
      ) : locales.length === 0 ? (
        <Vacio mensaje="Aún no hay locales registrados."
          accion={<Boton onClick={abrirCrear}><Plus className="h-4 w-4" /> Crear el primer local</Boton>} />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Código</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Nombre</th>
                <th className="hidden px-4 py-3 text-left font-medium text-slate-500 md:table-cell">Zona</th>
                <th className="hidden px-4 py-3 text-left font-medium text-slate-500 md:table-cell">Nivel</th>
                <th className="hidden px-4 py-3 text-left font-medium text-slate-500 lg:table-cell">Área m²</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Estado</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {locales.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{l.codigo}</td>
                  <td className="px-4 py-3 text-slate-600">{l.nombre || "—"}</td>
                  <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{l.zonas?.nombre ?? "—"}</td>
                  <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{l.nivel || "—"}</td>
                  <td className="hidden px-4 py-3 text-slate-600 lg:table-cell">{l.area_m2 ?? "—"}</td>
                  <td className="px-4 py-3"><Etiqueta texto={l.estado} color={COLOR_ESTADO[l.estado] ?? "gris"} /></td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => abrirEditar(l)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Editar"><Pencil className="h-4 w-4" /></button>
                      <button onClick={() => eliminar(l)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Eliminar"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal titulo={editandoId ? "Editar local" : "Nuevo local"} abierto={modalAbierto} onCerrar={() => setModalAbierto(false)}>
        <div className="space-y-4">
          <Aviso tipo="error" mensaje={mensaje} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Código" value={form.codigo} onChange={(v) => setForm({ ...form, codigo: v })} requerido placeholder="L-101" />
            <Campo etiqueta="Nombre" value={form.nombre} onChange={(v) => setForm({ ...form, nombre: v })} placeholder="Nombre comercial" />
            <Seleccion etiqueta="Zona" value={form.zona_id} onChange={(v) => setForm({ ...form, zona_id: v })} opciones={opcionesZonas} />
            <Campo etiqueta="Nivel" value={form.nivel} onChange={(v) => setForm({ ...form, nivel: v })} placeholder="Ej. Planta alta" />
            <Campo etiqueta="Área (m²)" value={form.area_m2} onChange={(v) => setForm({ ...form, area_m2: v })} tipo="number" placeholder="45" />
            <Seleccion
              etiqueta="Estado"
              value={form.estado}
              onChange={(v) => setForm({ ...form, estado: v })}
              requerido
              opciones={[
                { valor: "disponible", texto: "Disponible" },
                { valor: "ocupado", texto: "Ocupado" },
                { valor: "mantenimiento", texto: "Mantenimiento" },
              ]}
            />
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

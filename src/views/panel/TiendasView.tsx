"use client";

// VISTA: listado y gestión de tiendas

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import {
  listarTiendas, listarInquilinosParaSeleccion, crearTienda,
  actualizarTienda, eliminarTienda, type DatosTienda,
} from "../../controllers/tiendas.controller";
import { getDb } from "../../lib/db";
import { Boton, Campo, Seleccion, Tarjeta, Modal, Aviso, Vacio } from "../componentes/ui";

const FORMULARIO_VACIO: DatosTienda = {
  inquilino_id: "", local_id: "", nombre: "", categoria: "",
};

export default function TiendasView() {
  const [tiendas, setTiendas] = useState<Awaited<ReturnType<typeof listarTiendas>>>([]);
  const [inquilinos, setInquilinos] = useState<{ id: string; nombre: string }[]>([]);
  const [locales, setLocales] = useState<{ id: string; codigo: string }[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [form, setForm] = useState<DatosTienda>(FORMULARIO_VACIO);
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    try {
      const [ts, is, ls] = await Promise.all([
        listarTiendas(), listarInquilinosParaSeleccion(),
        getDb().from("locales").select("id, codigo").then(({ data, error }) => {
          if (error) throw new Error(error.message);
          return data ?? [];
        }),
      ]);
      setTiendas(ts);
      setInquilinos(is);
      setLocales(ls);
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

  function abrirEditar(t: (typeof tiendas)[number]) {
    setEditandoId(t.id);
    setForm({
      inquilino_id: t.inquilino_id,
      local_id: t.local_id ?? "",
      nombre: t.nombre,
      categoria: t.categoria ?? "",
    });
    setMensaje("");
    setModalAbierto(true);
  }

  async function guardar() {
    setGuardando(true);
    setMensaje("");
    const error = editandoId
      ? await actualizarTienda(editandoId, form)
      : await crearTienda(form);
    setGuardando(false);
    if (error === "") {
      setModalAbierto(false);
      cargar();
    } else {
      setMensaje(error);
    }
  }

  async function eliminar(t: (typeof tiendas)[number]) {
    if (!confirm(`¿Eliminar la tienda "${t.nombre}"?`)) return;
    const error = await eliminarTienda(t.id, t.nombre);
    if (error !== "") alert(error);
    cargar();
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Tiendas</h1>
          <p className="text-sm text-slate-500">Negocios operados por los inquilinos</p>
        </div>
        <Boton onClick={abrirCrear}><Plus className="h-4 w-4" /> Nueva tienda</Boton>
      </div>

      {errorCarga !== "" && <Aviso tipo="error" mensaje={errorCarga} />}

      {cargando ? (
        <p className="py-12 text-center text-sm text-slate-500">Cargando…</p>
      ) : tiendas.length === 0 ? (
        <Vacio mensaje="Aún no hay tiendas registradas."
          accion={<Boton onClick={abrirCrear}><Plus className="h-4 w-4" /> Crear la primera</Boton>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tiendas.map((t) => (
            <Tarjeta key={t.id} className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-lg">🏪</div>
                <div className="flex gap-1">
                  <button onClick={() => abrirEditar(t)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Editar"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => eliminar(t)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Eliminar"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <h3 className="mt-3 font-semibold text-slate-900">{t.nombre}</h3>
              <p className="mt-1 text-sm text-slate-500">
                {t.categoria || "Sin categoría"}
              </p>
              <p className="mt-2 text-xs text-slate-400">
                {t.inquilinos?.nombre ?? "—"} · Local {t.locales?.codigo ?? "sin asignar"}
              </p>
            </Tarjeta>
          ))}
        </div>
      )}

      <Modal titulo={editandoId ? "Editar tienda" : "Nueva tienda"} abierto={modalAbierto} onCerrar={() => setModalAbierto(false)}>
        <div className="space-y-4">
          <Aviso tipo="error" mensaje={mensaje} />
          <Campo etiqueta="Nombre" value={form.nombre} onChange={(v) => setForm({ ...form, nombre: v })} requerido placeholder="Nombre de la tienda" />
          <Seleccion
            etiqueta="Inquilino"
            value={form.inquilino_id}
            onChange={(v) => setForm({ ...form, inquilino_id: v })}
            requerido
            opciones={[{ valor: "", texto: "— Elegir —" }, ...inquilinos.map((i) => ({ valor: i.id, texto: i.nombre }))]}
          />
          <Seleccion
            etiqueta="Local"
            value={form.local_id}
            onChange={(v) => setForm({ ...form, local_id: v })}
            opciones={[{ valor: "", texto: "— Sin local —" }, ...locales.map((l) => ({ valor: l.id, texto: l.codigo }))]}
          />
          <Campo etiqueta="Categoría" value={form.categoria} onChange={(v) => setForm({ ...form, categoria: v })} placeholder="Ej. Ropa, comida…" />
          <div className="flex justify-end gap-2 pt-2">
            <Boton variante="secundario" onClick={() => setModalAbierto(false)}>Cancelar</Boton>
            <Boton onClick={guardar} disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</Boton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

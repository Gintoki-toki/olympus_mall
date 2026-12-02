"use client";

// VISTA: listado y gestión de inquilinos

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, FileText } from "lucide-react";
import {
  listarInquilinos, crearInquilino, actualizarInquilino,
  eliminarInquilino, type DatosInquilino,
} from "../../controllers/inquilinos.controller";
import { Boton, Campo, Tarjeta, Modal, Aviso, Vacio } from "../componentes/ui";

const FORMULARIO_VACIO: DatosInquilino = {
  nombre: "", documento: "", telefono: "", email: "", direccion: "",
};

export default function InquilinosView() {
  const [inquilinos, setInquilinos] = useState<Awaited<ReturnType<typeof listarInquilinos>>>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [form, setForm] = useState<DatosInquilino>(FORMULARIO_VACIO);
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    try {
      setInquilinos(await listarInquilinos());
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

  function abrirEditar(i: (typeof inquilinos)[number]) {
    setEditandoId(i.id);
    setForm({
      nombre: i.nombre,
      documento: i.documento ?? "",
      telefono: i.telefono ?? "",
      email: i.email ?? "",
      direccion: i.direccion ?? "",
    });
    setMensaje("");
    setModalAbierto(true);
  }

  async function guardar() {
    setGuardando(true);
    setMensaje("");
    const error = editandoId
      ? await actualizarInquilino(editandoId, form)
      : await crearInquilino(form);
    setGuardando(false);
    if (error === "") {
      setModalAbierto(false);
      cargar();
    } else {
      setMensaje(error);
    }
  }

  async function eliminar(i: (typeof inquilinos)[number]) {
    if (!confirm(`¿Eliminar al inquilino "${i.nombre}"? Se borrarán sus contratos, tiendas y documentos.`)) return;
    const error = await eliminarInquilino(i.id, i.nombre);
    if (error !== "") alert(error);
    cargar();
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Inquilinos</h1>
          <p className="text-sm text-slate-500">Personas y empresas que alquilan locales</p>
        </div>
        <Boton onClick={abrirCrear}><Plus className="h-4 w-4" /> Nuevo inquilino</Boton>
      </div>

      {errorCarga !== "" && <Aviso tipo="error" mensaje={errorCarga} />}

      {cargando ? (
        <p className="py-12 text-center text-sm text-slate-500">Cargando…</p>
      ) : inquilinos.length === 0 ? (
        <Vacio mensaje="Aún no hay inquilinos registrados."
          accion={<Boton onClick={abrirCrear}><Plus className="h-4 w-4" /> Crear el primero</Boton>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {inquilinos.map((i) => (
            <Tarjeta key={i.id} className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-50 text-sm font-bold text-violet-700">
                  {i.nombre.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex gap-1">
                  <button onClick={() => abrirEditar(i)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Editar"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => eliminar(i)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Eliminar"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <h3 className="mt-3 font-semibold text-slate-900">{i.nombre}</h3>
              <dl className="mt-2 space-y-1 text-sm text-slate-500">
                {i.documento && <p>Doc.: {i.documento}</p>}
                {i.telefono && <p>Tel.: {i.telefono}</p>}
                {i.email && <p className="truncate">{i.email}</p>}
              </dl>
              <Link
                href={`/inquilinos/${i.id}/documentos`}
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-slate-900 hover:underline"
              >
                <FileText className="h-4 w-4" />
                Documentos
              </Link>
            </Tarjeta>
          ))}
        </div>
      )}

      <Modal titulo={editandoId ? "Editar inquilino" : "Nuevo inquilino"} abierto={modalAbierto} onCerrar={() => setModalAbierto(false)}>
        <div className="space-y-4">
          <Aviso tipo="error" mensaje={mensaje} />
          <Campo etiqueta="Nombre" value={form.nombre} onChange={(v) => setForm({ ...form, nombre: v })} requerido placeholder="Nombre o razón social" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Documento / RIF" value={form.documento} onChange={(v) => setForm({ ...form, documento: v })} />
            <Campo etiqueta="Teléfono" value={form.telefono} onChange={(v) => setForm({ ...form, telefono: v })} />
          </div>
          <Campo etiqueta="Correo electrónico" value={form.email} onChange={(v) => setForm({ ...form, email: v })} tipo="email" />
          <Campo etiqueta="Dirección" value={form.direccion} onChange={(v) => setForm({ ...form, direccion: v })} />
          <div className="flex justify-end gap-2 pt-2">
            <Boton variante="secundario" onClick={() => setModalAbierto(false)}>Cancelar</Boton>
            <Boton onClick={guardar} disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</Boton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

"use client";

// VISTA: listado y gestión de zonas

import { useEffect, useState } from "react";
import { Map, Plus, Pencil, Trash2 } from "lucide-react";
import {
  listarZonas, crearZona, actualizarZona, eliminarZona,
} from "../../controllers/zonas.controller";
import type { Zona } from "../../models/tablas";
import { Boton, Campo, Tarjeta, Modal, Aviso, Vacio } from "../componentes/ui";

export default function ZonasView() {
  const [zonas, setZonas] = useState<Zona[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState<Zona | null>(null);
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    try {
      setZonas(await listarZonas());
    } catch (e) {
      setErrorCarga(e instanceof Error ? e.message : "Error al cargar");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => { cargar(); }, []);

  function abrirCrear() {
    setEditando(null);
    setNombre("");
    setDescripcion("");
    setMensaje("");
    setModalAbierto(true);
  }

  function abrirEditar(z: Zona) {
    setEditando(z);
    setNombre(z.nombre);
    setDescripcion(z.descripcion ?? "");
    setMensaje("");
    setModalAbierto(true);
  }

  async function guardar() {
    setGuardando(true);
    setMensaje("");
    const error = editando
      ? await actualizarZona(editando.id, nombre, descripcion)
      : await crearZona(nombre, descripcion);
    setGuardando(false);
    if (error === "") {
      setModalAbierto(false);
      cargar();
    } else {
      setMensaje(error);
    }
  }

  async function eliminar(z: Zona) {
    if (!confirm(`¿Eliminar la zona "${z.nombre}"?`)) return;
    const error = await eliminarZona(z.id, z.nombre);
    if (error !== "") alert(error);
    cargar();
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Zonas</h1>
          <p className="text-sm text-slate-500">Áreas y secciones del centro comercial</p>
        </div>
        <Boton onClick={abrirCrear}>
          <Plus className="h-4 w-4" /> Nueva zona
        </Boton>
      </div>

      {errorCarga !== "" && <Aviso tipo="error" mensaje={errorCarga} />}

      {cargando ? (
        <p className="py-12 text-center text-sm text-slate-500">Cargando…</p>
      ) : zonas.length === 0 ? (
        <Vacio
          mensaje="Aún no hay zonas registradas."
          accion={<Boton onClick={abrirCrear}><Plus className="h-4 w-4" /> Crear la primera zona</Boton>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {zonas.map((z) => (
            <Tarjeta key={z.id} className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-50">
                  <Map className="h-5 w-5 text-sky-600" />
                </div>
                <div className="flex gap-1">
                  <button onClick={() => abrirEditar(z)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Editar">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button onClick={() => eliminar(z)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Eliminar">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <h3 className="mt-3 font-semibold text-slate-900">{z.nombre}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                {z.descripcion || "Sin descripción"}
              </p>
            </Tarjeta>
          ))}
        </div>
      )}

      <Modal
        titulo={editando ? "Editar zona" : "Nueva zona"}
        abierto={modalAbierto}
        onCerrar={() => setModalAbierto(false)}
      >
        <div className="space-y-4">
          <Aviso tipo="error" mensaje={mensaje} />
          <Campo etiqueta="Nombre" value={nombre} onChange={setNombre} requerido placeholder="Ej. Ala norte" />
          <Campo etiqueta="Descripción" value={descripcion} onChange={setDescripcion} placeholder="Descripción de la zona" />
          <div className="flex justify-end gap-2 pt-2">
            <Boton variante="secundario" onClick={() => setModalAbierto(false)}>Cancelar</Boton>
            <Boton onClick={guardar} disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</Boton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

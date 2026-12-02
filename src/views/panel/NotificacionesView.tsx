"use client";

// VISTA: notificaciones del sistema

import { useEffect, useState } from "react";
import { Plus, Trash2, Bell, AlertTriangle, Clock, Check } from "lucide-react";
import {
  listarNotificaciones, crearNotificacion, marcarLeida,
  eliminarNotificacion, type DatosNotificacion,
} from "../../controllers/notificaciones.controller";
import { fechaCorta } from "../../lib/fechas";
import { Boton, Campo, Seleccion, Tarjeta, Modal, Aviso, Vacio } from "../componentes/ui";

const ICONO_TIPO = { info: Bell, alerta: AlertTriangle, recordatorio: Clock };

const FORMULARIO_VACIO: DatosNotificacion = { titulo: "", mensaje: "", tipo: "info" };

export default function NotificacionesView() {
  const [notificaciones, setNotificaciones] = useState<Awaited<ReturnType<typeof listarNotificaciones>>>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [form, setForm] = useState<DatosNotificacion>(FORMULARIO_VACIO);
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    try {
      setNotificaciones(await listarNotificaciones());
    } catch (e) {
      setErrorCarga(e instanceof Error ? e.message : "Error al cargar");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => { cargar(); }, []);

  async function guardar() {
    setGuardando(true);
    setMensaje("");
    const error = await crearNotificacion(form);
    setGuardando(false);
    if (error === "") {
      setModalAbierto(false);
      setForm(FORMULARIO_VACIO);
      cargar();
    } else {
      setMensaje(error);
    }
  }

  async function alternarLeida(n: (typeof notificaciones)[number]) {
    await marcarLeida(n.id, !n.leida);
    cargar();
  }

  async function eliminar(n: (typeof notificaciones)[number]) {
    if (!confirm("¿Eliminar esta notificación?")) return;
    const error = await eliminarNotificacion(n.id);
    if (error !== "") alert(error);
    cargar();
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Notificaciones</h1>
          <p className="text-sm text-slate-500">Avisos y recordatorios del mall</p>
        </div>
        <Boton onClick={() => { setForm(FORMULARIO_VACIO); setMensaje(""); setModalAbierto(true); }}>
          <Plus className="h-4 w-4" /> Nueva notificación
        </Boton>
      </div>

      {errorCarga !== "" && <Aviso tipo="error" mensaje={errorCarga} />}

      {cargando ? (
        <p className="py-12 text-center text-sm text-slate-500">Cargando…</p>
      ) : notificaciones.length === 0 ? (
        <Vacio mensaje="No hay notificaciones." />
      ) : (
        <div className="space-y-3">
          {notificaciones.map((n) => {
            const Icono = ICONO_TIPO[n.tipo as keyof typeof ICONO_TIPO] ?? Bell;
            return (
              <Tarjeta key={n.id} className={`p-4 ${!n.leida ? "border-l-4 border-l-sky-500" : ""}`}>
                <div className="flex items-start gap-4">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${n.tipo === "alerta" ? "bg-red-50" : n.tipo === "recordatorio" ? "bg-amber-50" : "bg-sky-50"}`}>
                    <Icono className={`h-5 w-5 ${n.tipo === "alerta" ? "text-red-600" : n.tipo === "recordatorio" ? "text-amber-600" : "text-sky-600"}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className={`font-semibold ${n.leida ? "text-slate-600" : "text-slate-900"}`}>{n.titulo}</p>
                      {!n.leida && <span className="h-2 w-2 rounded-full bg-sky-500" />}
                    </div>
                    {n.mensaje && <p className="mt-0.5 text-sm text-slate-500">{n.mensaje}</p>}
                    <p className="mt-1 text-xs text-slate-400">{fechaCorta(n.created_at.slice(0, 10))}</p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button onClick={() => alternarLeida(n)} className="rounded-lg p-1.5 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600" aria-label={n.leida ? "Marcar como no leída" : "Marcar como leída"}>
                      <Check className="h-4 w-4" />
                    </button>
                    <button onClick={() => eliminar(n)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Eliminar">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Tarjeta>
            );
          })}
        </div>
      )}

      <Modal titulo="Nueva notificación" abierto={modalAbierto} onCerrar={() => setModalAbierto(false)}>
        <div className="space-y-4">
          <Aviso tipo="error" mensaje={mensaje} />
          <Campo etiqueta="Título" value={form.titulo} onChange={(v) => setForm({ ...form, titulo: v })} requerido placeholder="Ej. Corte de luz programado" />
          <Campo etiqueta="Mensaje" value={form.mensaje} onChange={(v) => setForm({ ...form, mensaje: v })} placeholder="Detalles del aviso" />
          <Seleccion
            etiqueta="Tipo"
            value={form.tipo}
            onChange={(v) => setForm({ ...form, tipo: v })}
            requerido
            opciones={[
              { valor: "info", texto: "Información" },
              { valor: "alerta", texto: "Alerta" },
              { valor: "recordatorio", texto: "Recordatorio" },
            ]}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Boton variante="secundario" onClick={() => setModalAbierto(false)}>Cancelar</Boton>
            <Boton onClick={guardar} disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</Boton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

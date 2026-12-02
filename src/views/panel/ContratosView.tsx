"use client";

// VISTA: listado y gestión de contratos

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, CreditCard } from "lucide-react";
import {
  listarContratos, listarInquilinosParaSeleccion, listarLocalesParaSeleccion,
  crearContrato, actualizarContrato, eliminarContrato, type DatosContrato,
} from "../../controllers/contratos.controller";
import { fechaCorta, formatearDinero } from "../../lib/fechas";
import { Boton, Campo, Seleccion, Modal, Aviso, Vacio, Etiqueta } from "../componentes/ui";

const COLOR_ESTADO: Record<string, "verde" | "rojo" | "gris" | "amarillo"> = {
  activo: "verde",
  vencido: "rojo",
  cancelado: "gris",
  borrador: "amarillo",
};

const FORMULARIO_VACIO: DatosContrato = {
  inquilino_id: "", local_id: "", fecha_inicio: "", fecha_fin: "",
  monto_mensual: "", dia_pago: "5", estado: "activo",
};

export default function ContratosView() {
  const [contratos, setContratos] = useState<Awaited<ReturnType<typeof listarContratos>>>([]);
  const [inquilinos, setInquilinos] = useState<{ id: string; nombre: string }[]>([]);
  const [locales, setLocales] = useState<{ id: string; codigo: string }[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [form, setForm] = useState<DatosContrato>(FORMULARIO_VACIO);
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    try {
      const [cs, is, ls] = await Promise.all([
        listarContratos(), listarInquilinosParaSeleccion(), listarLocalesParaSeleccion(),
      ]);
      setContratos(cs);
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

  function abrirEditar(c: (typeof contratos)[number]) {
    setEditandoId(c.id);
    setForm({
      inquilino_id: c.inquilino_id,
      local_id: c.local_id ?? "",
      fecha_inicio: c.fecha_inicio,
      fecha_fin: c.fecha_fin,
      monto_mensual: String(c.monto_mensual),
      dia_pago: String(c.dia_pago),
      estado: c.estado,
    });
    setMensaje("");
    setModalAbierto(true);
  }

  async function guardar() {
    setGuardando(true);
    setMensaje("");
    const error = editandoId
      ? await actualizarContrato(editandoId, form)
      : await crearContrato(form);
    setGuardando(false);
    if (error === "") {
      setModalAbierto(false);
      cargar();
    } else {
      setMensaje(error);
    }
  }

  async function eliminar(c: (typeof contratos)[number]) {
    if (!confirm("¿Eliminar este contrato? También se borrarán sus pagos.")) return;
    const error = await eliminarContrato(c.id);
    if (error !== "") alert(error);
    cargar();
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Contratos</h1>
          <p className="text-sm text-slate-500">Acuerdos de alquiler entre el mall y los inquilinos</p>
        </div>
        <Boton onClick={abrirCrear}><Plus className="h-4 w-4" /> Nuevo contrato</Boton>
      </div>

      {errorCarga !== "" && <Aviso tipo="error" mensaje={errorCarga} />}

      {cargando ? (
        <p className="py-12 text-center text-sm text-slate-500">Cargando…</p>
      ) : contratos.length === 0 ? (
        <Vacio mensaje="Aún no hay contratos registrados."
          accion={<Boton onClick={abrirCrear}><Plus className="h-4 w-4" /> Crear el primero</Boton>} />
      ) : (
        <div className="space-y-3">
          {contratos.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-slate-900">{c.inquilinos?.nombre ?? "—"}</p>
                  <Etiqueta texto={c.estado} color={COLOR_ESTADO[c.estado] ?? "gris"} />
                </div>
                <p className="mt-0.5 text-sm text-slate-500">
                  Local {c.locales?.codigo ?? "—"} · {fechaCorta(c.fecha_inicio)} → {fechaCorta(c.fecha_fin)} · {formatearDinero(c.monto_mensual, c.moneda)}/mes
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Link
                  href={`/contratos/${c.id}/pagos`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <CreditCard className="h-3.5 w-3.5" /> Pagos
                </Link>
                <button onClick={() => abrirEditar(c)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Editar"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => eliminar(c)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Eliminar"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal titulo={editandoId ? "Editar contrato" : "Nuevo contrato"} abierto={modalAbierto} onCerrar={() => setModalAbierto(false)}>
        <div className="space-y-4">
          <Aviso tipo="error" mensaje={mensaje} />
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
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Fecha de inicio" value={form.fecha_inicio} onChange={(v) => setForm({ ...form, fecha_inicio: v })} tipo="date" requerido />
            <Campo etiqueta="Fecha de fin" value={form.fecha_fin} onChange={(v) => setForm({ ...form, fecha_fin: v })} tipo="date" requerido />
            <Campo etiqueta="Monto mensual" value={form.monto_mensual} onChange={(v) => setForm({ ...form, monto_mensual: v })} tipo="number" requerido placeholder="1200" />
            <Campo etiqueta="Día de pago (1–28)" value={form.dia_pago} onChange={(v) => setForm({ ...form, dia_pago: v })} tipo="number" />
          </div>
          <Seleccion
            etiqueta="Estado"
            value={form.estado}
            onChange={(v) => setForm({ ...form, estado: v })}
            requerido
            opciones={[
              { valor: "activo", texto: "Activo" },
              { valor: "borrador", texto: "Borrador" },
              { valor: "vencido", texto: "Vencido" },
              { valor: "cancelado", texto: "Cancelado" },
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

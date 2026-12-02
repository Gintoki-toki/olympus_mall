"use client";

// VISTA: listado y gestión de pagos

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import {
  listarPagos, listarContratosParaSeleccion, crearPago,
  actualizarPago, eliminarPago, type DatosPago,
} from "../../controllers/pagos.controller";
import { fechaCorta, formatearDinero } from "../../lib/fechas";
import { Boton, Campo, Seleccion, Modal, Aviso, Vacio, Etiqueta } from "../componentes/ui";

const COLOR_ESTADO: Record<string, "verde" | "rojo" | "amarillo" | "gris"> = {
  pagado: "verde",
  pendiente: "amarillo",
  atrasado: "rojo",
  anulado: "gris",
};

const FORMULARIO_VACIO: DatosPago = {
  contrato_id: "", fecha_vencimiento: "", fecha_pago: "", monto: "",
  estado: "pendiente", metodo_pago: "", referencia: "",
};

export default function PagosView() {
  const [pagos, setPagos] = useState<Awaited<ReturnType<typeof listarPagos>>>([]);
  const [contratos, setContratos] = useState<Awaited<ReturnType<typeof listarContratosParaSeleccion>>>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [form, setForm] = useState<DatosPago>(FORMULARIO_VACIO);
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    try {
      const [ps, cs] = await Promise.all([listarPagos(), listarContratosParaSeleccion()]);
      setPagos(ps);
      setContratos(cs);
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

  function abrirEditar(p: (typeof pagos)[number]) {
    setEditandoId(p.id);
    setForm({
      contrato_id: p.contrato_id,
      fecha_vencimiento: p.fecha_vencimiento,
      fecha_pago: p.fecha_pago ?? "",
      monto: String(p.monto),
      estado: p.estado,
      metodo_pago: p.metodo_pago ?? "",
      referencia: p.referencia ?? "",
    });
    setMensaje("");
    setModalAbierto(true);
  }

  async function guardar() {
    setGuardando(true);
    setMensaje("");
    const error = editandoId
      ? await actualizarPago(editandoId, form)
      : await crearPago(form);
    setGuardando(false);
    if (error === "") {
      setModalAbierto(false);
      cargar();
    } else {
      setMensaje(error);
    }
  }

  async function eliminar(p: (typeof pagos)[number]) {
    if (!confirm("¿Eliminar este pago?")) return;
    const error = await eliminarPago(p.id);
    if (error !== "") alert(error);
    cargar();
  }

  const opcionesContratos = [
    { valor: "", texto: "— Elegir —" },
    ...contratos.map((c) => ({
      valor: c.id,
      texto: `${c.inquilinos?.nombre ?? "—"} · ${c.locales?.codigo ?? "sin local"}`,
    })),
  ];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Pagos</h1>
          <p className="text-sm text-slate-500">Cuotas de los contratos de alquiler</p>
        </div>
        <Boton onClick={abrirCrear}><Plus className="h-4 w-4" /> Registrar pago</Boton>
      </div>

      {errorCarga !== "" && <Aviso tipo="error" mensaje={errorCarga} />}

      {cargando ? (
        <p className="py-12 text-center text-sm text-slate-500">Cargando…</p>
      ) : pagos.length === 0 ? (
        <Vacio mensaje="Aún no hay pagos registrados."
          accion={<Boton onClick={abrirCrear}><Plus className="h-4 w-4" /> Registrar el primero</Boton>} />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Inquilino</th>
                <th className="hidden px-4 py-3 text-left font-medium text-slate-500 md:table-cell">Vencimiento</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Monto</th>
                <th className="hidden px-4 py-3 text-left font-medium text-slate-500 sm:table-cell">Método</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Estado</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pagos.map((p) => {
                const c = p.contratos;
                return (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {c?.inquilinos?.nombre ?? "—"}
                      <span className="block text-xs font-normal text-slate-400">Local {c?.locales?.codigo ?? "—"}</span>
                    </td>
                    <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{fechaCorta(p.fecha_vencimiento)}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{formatearDinero(p.monto)}</td>
                    <td className="hidden px-4 py-3 text-slate-600 sm:table-cell">{p.metodo_pago || "—"}</td>
                    <td className="px-4 py-3"><Etiqueta texto={p.estado} color={COLOR_ESTADO[p.estado] ?? "gris"} /></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => abrirEditar(p)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Editar"><Pencil className="h-4 w-4" /></button>
                        <button onClick={() => eliminar(p)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Eliminar"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal titulo={editandoId ? "Editar pago" : "Registrar pago"} abierto={modalAbierto} onCerrar={() => setModalAbierto(false)}>
        <div className="space-y-4">
          <Aviso tipo="error" mensaje={mensaje} />
          <Seleccion etiqueta="Contrato" value={form.contrato_id} onChange={(v) => setForm({ ...form, contrato_id: v })} requerido opciones={opcionesContratos} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Vencimiento" value={form.fecha_vencimiento} onChange={(v) => setForm({ ...form, fecha_vencimiento: v })} tipo="date" requerido />
            <Campo etiqueta="Fecha de pago" value={form.fecha_pago} onChange={(v) => setForm({ ...form, fecha_pago: v })} tipo="date" />
            <Campo etiqueta="Monto" value={form.monto} onChange={(v) => setForm({ ...form, monto: v })} tipo="number" requerido placeholder="1200" />
            <Seleccion
              etiqueta="Estado"
              value={form.estado}
              onChange={(v) => setForm({ ...form, estado: v })}
              requerido
              opciones={[
                { valor: "pendiente", texto: "Pendiente" },
                { valor: "pagado", texto: "Pagado" },
                { valor: "atrasado", texto: "Atrasado" },
                { valor: "anulado", texto: "Anulado" },
              ]}
            />
            <Campo etiqueta="Método de pago" value={form.metodo_pago} onChange={(v) => setForm({ ...form, metodo_pago: v })} placeholder="Ej. Transferencia" />
            <Campo etiqueta="Referencia" value={form.referencia} onChange={(v) => setForm({ ...form, referencia: v })} placeholder="N.º de operación" />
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

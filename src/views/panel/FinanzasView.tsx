"use client";

// VISTA: movimientos financieros (ingresos y gastos)

import { useEffect, useState } from "react";
import { Plus, Trash2, TrendingUp, TrendingDown, Wallet } from "lucide-react";
import {
  listarMovimientos, crearMovimiento, eliminarMovimiento, type DatosMovimiento,
} from "../../controllers/finanzas.controller";
import { fechaCorta, formatearDinero, hoyISO } from "../../lib/fechas";
import { Boton, Campo, Seleccion, Modal, Aviso, Vacio } from "../componentes/ui";

const FORMULARIO_VACIO: DatosMovimiento = {
  tipo: "ingreso", concepto: "", monto: "", fecha: "", categoria: "",
};

export default function FinanzasView() {
  const [movimientos, setMovimientos] = useState<Awaited<ReturnType<typeof listarMovimientos>>>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [form, setForm] = useState<DatosMovimiento>({ ...FORMULARIO_VACIO, fecha: hoyISO() });
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    try {
      setMovimientos(await listarMovimientos());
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
    const error = await crearMovimiento(form);
    setGuardando(false);
    if (error === "") {
      setModalAbierto(false);
      setForm({ ...FORMULARIO_VACIO, fecha: hoyISO() });
      cargar();
    } else {
      setMensaje(error);
    }
  }

  async function eliminar(m: (typeof movimientos)[number]) {
    if (!confirm(`¿Eliminar el movimiento "${m.concepto}"?`)) return;
    const error = await eliminarMovimiento(m.id);
    if (error !== "") alert(error);
    cargar();
  }

  const ingresos = movimientos.filter((m) => m.tipo === "ingreso").reduce((s, m) => s + m.monto, 0);
  const gastos = movimientos.filter((m) => m.tipo === "gasto").reduce((s, m) => s + m.monto, 0);
  const balance = ingresos - gastos;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Finanzas</h1>
          <p className="text-sm text-slate-500">Ingresos y gastos del centro comercial</p>
        </div>
        <Boton onClick={() => { setForm({ ...FORMULARIO_VACIO, fecha: hoyISO() }); setMensaje(""); setModalAbierto(true); }}>
          <Plus className="h-4 w-4" /> Nuevo movimiento
        </Boton>
      </div>

      {errorCarga !== "" && <Aviso tipo="error" mensaje={errorCarga} />}

      {!cargando && movimientos.length > 0 && (
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <TrendingUp className="h-4 w-4 text-emerald-600" /> Ingresos
            </div>
            <p className="mt-2 text-2xl font-bold text-emerald-600">{formatearDinero(ingresos)}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <TrendingDown className="h-4 w-4 text-red-600" /> Gastos
            </div>
            <p className="mt-2 text-2xl font-bold text-red-600">{formatearDinero(gastos)}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Wallet className="h-4 w-4 text-slate-900" /> Balance
            </div>
            <p className={`mt-2 text-2xl font-bold ${balance >= 0 ? "text-slate-900" : "text-red-600"}`}>
              {formatearDinero(balance)}
            </p>
          </div>
        </div>
      )}

      {cargando ? (
        <p className="py-12 text-center text-sm text-slate-500">Cargando…</p>
      ) : movimientos.length === 0 ? (
        <Vacio mensaje="Aún no hay movimientos registrados." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Fecha</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Concepto</th>
                <th className="hidden px-4 py-3 text-left font-medium text-slate-500 sm:table-cell">Categoría</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Monto</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {movimientos.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-600">{fechaCorta(m.fecha)}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{m.concepto}</td>
                  <td className="hidden px-4 py-3 text-slate-600 sm:table-cell">{m.categoria || "—"}</td>
                  <td className={`px-4 py-3 font-medium ${m.tipo === "ingreso" ? "text-emerald-600" : "text-red-600"}`}>
                    {m.tipo === "ingreso" ? "+" : "−"} {formatearDinero(m.monto)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end">
                      <button onClick={() => eliminar(m)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Eliminar">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal titulo="Nuevo movimiento" abierto={modalAbierto} onCerrar={() => setModalAbierto(false)}>
        <div className="space-y-4">
          <Aviso tipo="error" mensaje={mensaje} />
          <Seleccion
            etiqueta="Tipo"
            value={form.tipo}
            onChange={(v) => setForm({ ...form, tipo: v })}
            requerido
            opciones={[{ valor: "ingreso", texto: "Ingreso" }, { valor: "gasto", texto: "Gasto" }]}
          />
          <Campo etiqueta="Concepto" value={form.concepto} onChange={(v) => setForm({ ...form, concepto: v })} requerido placeholder="Ej. Alquiler local L-101" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Monto" value={form.monto} onChange={(v) => setForm({ ...form, monto: v })} tipo="number" requerido placeholder="500" />
            <Campo etiqueta="Fecha" value={form.fecha} onChange={(v) => setForm({ ...form, fecha: v })} tipo="date" requerido />
          </div>
          <Campo etiqueta="Categoría" value={form.categoria} onChange={(v) => setForm({ ...form, categoria: v })} placeholder="Ej. Mantenimiento" />
          <div className="flex justify-end gap-2 pt-2">
            <Boton variante="secundario" onClick={() => setModalAbierto(false)}>Cancelar</Boton>
            <Boton onClick={guardar} disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</Boton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

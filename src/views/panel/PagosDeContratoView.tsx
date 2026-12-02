"use client";

// VISTA: calendario de pagos de un contrato

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { listarPagosDeContrato, crearPago, eliminarPago, type DatosPago } from "../../controllers/pagos.controller";
import { listarContratosParaSeleccion } from "../../controllers/pagos.controller";
import { fechaCorta, formatearDinero } from "../../lib/fechas";
import { Boton, Campo, Seleccion, Modal, Aviso, Vacio, Etiqueta } from "../componentes/ui";

const COLOR_ESTADO: Record<string, "verde" | "rojo" | "amarillo" | "gris"> = {
  pagado: "verde", pendiente: "amarillo", atrasado: "rojo", anulado: "gris",
};

const FORMULARIO_VACIO: DatosPago = {
  contrato_id: "", fecha_vencimiento: "", fecha_pago: "", monto: "",
  estado: "pendiente", metodo_pago: "", referencia: "",
};

export default function PagosDeContratoView() {
  const params = useParams();
  const contratoId = String(params?.id ?? "");

  const [descripcionContrato, setDescripcionContrato] = useState("");
  const [pagos, setPagos] = useState<Awaited<ReturnType<typeof listarPagosDeContrato>>>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [form, setForm] = useState<DatosPago>({ ...FORMULARIO_VACIO, contrato_id: contratoId });
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    try {
      const [contratos, ps] = await Promise.all([
        listarContratosParaSeleccion(),
        listarPagosDeContrato(contratoId),
      ]);
      const c = contratos.find((x) => x.id === contratoId);
      setDescripcionContrato(
        c ? `${c.inquilinos?.nombre ?? "—"} · Local ${c.locales?.codigo ?? "—"}` : ""
      );
      setPagos(ps);
    } catch (e) {
      setErrorCarga(e instanceof Error ? e.message : "Error al cargar");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => { cargar(); }, [contratoId]);

  async function guardar() {
    setGuardando(true);
    setMensaje("");
    const error = await crearPago({ ...form, contrato_id: contratoId });
    setGuardando(false);
    if (error === "") {
      setModalAbierto(false);
      setForm({ ...FORMULARIO_VACIO, contrato_id: contratoId });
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

  const total = pagos.filter((p) => p.estado !== "anulado").reduce((s, p) => s + p.monto, 0);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/contratos" className="mb-1 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800">
            <ArrowLeft className="h-4 w-4" /> Volver a contratos
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Calendario de pagos</h1>
          {descripcionContrato && <p className="text-sm text-slate-500">{descripcionContrato} · Total: {formatearDinero(total)}</p>}
        </div>
        <Boton onClick={() => { setForm({ ...FORMULARIO_VACIO, contrato_id: contratoId }); setMensaje(""); setModalAbierto(true); }}>
          <Plus className="h-4 w-4" /> Agregar cuota
        </Boton>
      </div>

      {errorCarga !== "" && <Aviso tipo="error" mensaje={errorCarga} />}

      {cargando ? (
        <p className="py-12 text-center text-sm text-slate-500">Cargando…</p>
      ) : pagos.length === 0 ? (
        <Vacio mensaje="Este contrato no tiene cuotas registradas." />
      ) : (
        <div className="space-y-3">
          {pagos.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div>
                <p className="font-semibold text-slate-900">{formatearDinero(p.monto)}</p>
                <p className="text-sm text-slate-500">
                  Vence el {fechaCorta(p.fecha_vencimiento)}
                  {p.fecha_pago && ` · Pagado el ${fechaCorta(p.fecha_pago)}`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Etiqueta texto={p.estado} color={COLOR_ESTADO[p.estado] ?? "gris"} />
                <button onClick={() => eliminar(p)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Eliminar">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal titulo="Agregar cuota" abierto={modalAbierto} onCerrar={() => setModalAbierto(false)}>
        <div className="space-y-4">
          <Aviso tipo="error" mensaje={mensaje} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Vencimiento" value={form.fecha_vencimiento} onChange={(v) => setForm({ ...form, fecha_vencimiento: v })} tipo="date" requerido />
            <Campo etiqueta="Monto" value={form.monto} onChange={(v) => setForm({ ...form, monto: v })} tipo="number" requerido placeholder="1200" />
            <Campo etiqueta="Fecha de pago" value={form.fecha_pago} onChange={(v) => setForm({ ...form, fecha_pago: v })} tipo="date" />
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

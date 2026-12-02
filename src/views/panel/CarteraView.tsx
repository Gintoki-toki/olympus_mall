"use client";

// VISTA: cartera en mora (pagos atrasados y pendientes vencidos)

import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { listarPagos } from "../../controllers/pagos.controller";
import { fechaCorta, formatearDinero, estaVencida } from "../../lib/fechas";
import { Aviso, Vacio, Etiqueta, Tarjeta } from "../componentes/ui";

export default function CarteraView() {
  const [pagos, setPagos] = useState<Awaited<ReturnType<typeof listarPagos>>>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  useEffect(() => {
    listarPagos()
      .then(setPagos)
      .catch((e) => setErrorCarga(e instanceof Error ? e.message : "Error al cargar"))
      .finally(() => setCargando(false));
  }, []);

  const enMora = pagos.filter(
    (p) => p.estado !== "pagado" && p.estado !== "anulado" && estaVencida(p.fecha_vencimiento)
  );
  const totalMora = enMora.reduce((s, p) => s + p.monto, 0);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Cartera en mora</h1>
        <p className="text-sm text-slate-500">Pagos pendientes con fecha de vencimiento pasada</p>
      </div>

      {errorCarga !== "" && <Aviso tipo="error" mensaje={errorCarga} />}

      {cargando ? (
        <p className="py-12 text-center text-sm text-slate-500">Cargando…</p>
      ) : enMora.length === 0 ? (
        <Vacio mensaje="No hay pagos en mora. Todo al día." />
      ) : (
        <>
          <Tarjeta className="mb-6 flex items-center gap-4 border-red-200 bg-red-50 p-5">
            <AlertTriangle className="h-8 w-8 shrink-0 text-red-600" />
            <div>
              <p className="text-sm font-medium text-red-700">Total en mora</p>
              <p className="text-2xl font-bold text-red-700">{formatearDinero(totalMora)}</p>
            </div>
          </Tarjeta>

          <div className="space-y-3">
            {enMora.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div>
                  <p className="font-semibold text-slate-900">{p.contratos?.inquilinos?.nombre ?? "—"}</p>
                  <p className="text-sm text-slate-500">
                    Local {p.contratos?.locales?.codigo ?? "—"} · Venció el {fechaCorta(p.fecha_vencimiento)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-slate-900">{formatearDinero(p.monto)}</span>
                  <Etiqueta texto={p.estado} color={p.estado === "atrasado" ? "rojo" : "amarillo"} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

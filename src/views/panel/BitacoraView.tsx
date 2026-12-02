"use client";

// VISTA: bitácora (historial de acciones)

import { useEffect, useState } from "react";
import { ScrollText } from "lucide-react";
import { listarBitacora } from "../../controllers/auditoria.controller";
import type { Bitacora } from "../../models/tablas";
import { Aviso, Vacio, Tarjeta } from "../componentes/ui";

export default function BitacoraView() {
  const [entradas, setEntradas] = useState<Bitacora[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  useEffect(() => {
    listarBitacora()
      .then(setEntradas)
      .catch((e) => setErrorCarga(e instanceof Error ? e.message : "Error al cargar"))
      .finally(() => setCargando(false));
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Bitácora</h1>
        <p className="text-sm text-slate-500">Historial de acciones realizadas en el sistema</p>
      </div>

      {errorCarga !== "" && <Aviso tipo="error" mensaje={errorCarga} />}

      {cargando ? (
        <p className="py-12 text-center text-sm text-slate-500">Cargando…</p>
      ) : entradas.length === 0 ? (
        <Vacio mensaje="No hay acciones registradas todavía." />
      ) : (
        <div className="space-y-3">
          {entradas.map((e) => (
            <Tarjeta key={e.id} className="flex items-start gap-4 p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                <ScrollText className="h-4 w-4 text-slate-500" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-medium text-slate-900">{e.accion}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(e.created_at).toLocaleString("es-ES")}
                  </p>
                </div>
                {e.detalle && <p className="mt-0.5 text-sm text-slate-500">{e.detalle}</p>}
                {e.usuario && <p className="mt-0.5 text-xs text-slate-400">Por {e.usuario}</p>}
              </div>
            </Tarjeta>
          ))}
        </div>
      )}
    </div>
  );
}

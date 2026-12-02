"use client";

// VISTA: panel principal con resumen del estado del mall

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2, Users, FileText, CreditCard, AlertTriangle,
  Bell, TrendingUp, TrendingDown, ArrowRight, Package,
} from "lucide-react";
import { listarLocales } from "../../controllers/locales.controller";
import { listarInquilinos } from "../../controllers/inquilinos.controller";
import { listarContratos } from "../../controllers/contratos.controller";
import { listarPagos } from "../../controllers/pagos.controller";
import { listarMovimientos } from "../../controllers/finanzas.controller";
import { listarNotificaciones } from "../../controllers/notificaciones.controller";
import { formatearDinero, estaVencida } from "../../lib/fechas";
import { Tarjeta, Aviso } from "../componentes/ui";

type Resumen = {
  localesOcupados: number;
  localesTotales: number;
  inquilinos: number;
  contratosActivos: number;
  cuotasPendientes: { cantidad: number; monto: number };
  enMora: { cantidad: number; monto: number };
  ingresos: number;
  gastos: number;
  notificacionesSinLeer: number;
};

export default function InicioView() {
  const [resumen, setResumen] = useState<Resumen | null>(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  useEffect(() => {
    async function cargar() {
      try {
        const [locales, inquilinos, contratos, pagos, movimientos, notificaciones] =
          await Promise.all([
            listarLocales(),
            listarInquilinos(),
            listarContratos(),
            listarPagos(),
            listarMovimientos(),
            listarNotificaciones(),
          ]);

        const ocupados = locales.filter((l) => l.estado === "ocupado").length;
        const pendientes = pagos.filter((p) => p.estado === "pendiente");
        const mora = pagos.filter(
          (p) => p.estado !== "pagado" && p.estado !== "anulado" && estaVencida(p.fecha_vencimiento)
        );

        setResumen({
          localesOcupados: ocupados,
          localesTotales: locales.length,
          inquilinos: inquilinos.length,
          contratosActivos: contratos.filter((c) => c.estado === "activo").length,
          cuotasPendientes: {
            cantidad: pendientes.length,
            monto: pendientes.reduce((s, p) => s + p.monto, 0),
          },
          enMora: { cantidad: mora.length, monto: mora.reduce((s, p) => s + p.monto, 0) },
          ingresos: movimientos.filter((m) => m.tipo === "ingreso").reduce((s, m) => s + m.monto, 0),
          gastos: movimientos.filter((m) => m.tipo === "gasto").reduce((s, m) => s + m.monto, 0),
          notificacionesSinLeer: notificaciones.filter((n) => !n.leida).length,
        });
      } catch (e) {
        setErrorCarga(e instanceof Error ? e.message : "Error al cargar");
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, []);

  if (cargando) {
    return <p className="py-12 text-center text-sm text-slate-500">Cargando…</p>;
  }

  if (errorCarga !== "" || !resumen) {
    return <Aviso tipo="error" mensaje={errorCarga || "No se pudo cargar el resumen"} />;
  }

  const ocupacion =
    resumen.localesTotales > 0
      ? Math.round((resumen.localesOcupados / resumen.localesTotales) * 100)
      : 0;

  const tarjetas = [
    { titulo: "Ocupación", valor: `${ocupacion}%`, detalle: `${resumen.localesOcupados} de ${resumen.localesTotales} locales`, icono: Building2, enlace: "/locales" },
    { titulo: "Inquilinos", valor: String(resumen.inquilinos), detalle: "registrados", icono: Users, enlace: "/inquilinos" },
    { titulo: "Contratos activos", valor: String(resumen.contratosActivos), detalle: "en vigencia", icono: FileText, enlace: "/contratos" },
    { titulo: "Por cobrar", valor: formatearDinero(resumen.cuotasPendientes.monto), detalle: `${resumen.cuotasPendientes.cantidad} cuotas pendientes`, icono: CreditCard, enlace: "/pagos" },
  ];

  const enlacesRapidos = [
    { texto: "Ver cartera en mora", icono: AlertTriangle, href: "/cartera" },
    { texto: "Registrar movimiento", icono: TrendingUp, href: "/finanzas" },
    { texto: "Revisar notificaciones", icono: Bell, href: "/notificaciones" },
    { texto: "Gestionar productos", icono: Package, href: "/productos" },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Inicio</h1>
        <p className="text-sm text-slate-500">Resumen general del centro comercial</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tarjetas.map((t) => (
          <Link key={t.titulo} href={t.enlace}>
            <Tarjeta className="h-full p-5 transition-shadow hover:shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
                  <t.icono className="h-5 w-5 text-slate-600" />
                </div>
                <ArrowRight className="h-4 w-4 text-slate-300" />
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">{t.valor}</p>
              <p className="text-sm font-medium text-slate-700">{t.titulo}</p>
              <p className="text-xs text-slate-400">{t.detalle}</p>
            </Tarjeta>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Tarjeta className="p-5">
          <h2 className="font-semibold text-slate-900">Balance del período</h2>
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-slate-600">
                <TrendingUp className="h-4 w-4 text-emerald-600" /> Ingresos
              </span>
              <span className="font-semibold text-emerald-600">{formatearDinero(resumen.ingresos)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-slate-600">
                <TrendingDown className="h-4 w-4 text-red-600" /> Gastos
              </span>
              <span className="font-semibold text-red-600">{formatearDinero(resumen.gastos)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="text-sm font-medium text-slate-900">Resultado</span>
              <span className={`font-bold ${resumen.ingresos - resumen.gastos >= 0 ? "text-slate-900" : "text-red-600"}`}>
                {formatearDinero(resumen.ingresos - resumen.gastos)}
              </span>
            </div>
          </div>
        </Tarjeta>

        <Tarjeta className="p-5">
          <h2 className="font-semibold text-slate-900">Accesos rápidos</h2>
          <div className="mt-4 space-y-2">
            {enlacesRapidos.map((e) => (
              <Link
                key={e.href}
                href={e.href}
                className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <span className="flex items-center gap-2">
                  <e.icono className="h-4 w-4 text-slate-400" /> {e.texto}
                </span>
                <ArrowRight className="h-4 w-4 text-slate-300" />
              </Link>
            ))}
          </div>
          {resumen.enMora.cantidad > 0 && (
            <div className="mt-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {resumen.enMora.cantidad} pago(s) en mora por {formatearDinero(resumen.enMora.monto)}
            </div>
          )}
        </Tarjeta>
      </div>
    </div>
  );
}

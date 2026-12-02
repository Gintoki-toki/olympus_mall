"use client";

// Componentes de interfaz reutilizables (solo presentación)

import type { ReactNode } from "react";

type BotonProps = {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  variante?: "primario" | "secundario" | "peligro";
  className?: string;
  disabled?: boolean;
};

export function Boton({
  children,
  onClick,
  type = "button",
  variante = "primario",
  className = "",
  disabled = false,
}: BotonProps) {
  const estilos = {
    primario:
      "bg-slate-900 text-white hover:bg-slate-700 disabled:bg-slate-400",
    secundario:
      "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50",
    peligro: "bg-red-600 text-white hover:bg-red-500 disabled:bg-red-300",
  }[variante];

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium shadow-sm disabled:cursor-not-allowed ${estilos} ${className}`}
    >
      {children}
    </button>
  );
}

type CampoProps = {
  etiqueta: string;
  value: string;
  onChange: (v: string) => void;
  tipo?: string;
  requerido?: boolean;
  placeholder?: string;
};

export function Campo({
  etiqueta,
  value,
  onChange,
  tipo = "text",
  requerido = false,
  placeholder = "",
}: CampoProps) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">
        {etiqueta}
        {requerido && <span className="text-red-500"> *</span>}
      </span>
      <input
        type={tipo}
        value={value}
        required={requerido}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
      />
    </label>
  );
}

type SeleccionProps = {
  etiqueta: string;
  value: string;
  onChange: (v: string) => void;
  opciones: { valor: string; texto: string }[];
  requerido?: boolean;
};

export function Seleccion({
  etiqueta,
  value,
  onChange,
  opciones,
  requerido = false,
}: SeleccionProps) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">
        {etiqueta}
        {requerido && <span className="text-red-500"> *</span>}
      </span>
      <select
        value={value}
        required={requerido}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
      >
        {opciones.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.texto}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Tarjeta({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white shadow-sm ${className}`}
    >
      {children}
    </div>
  );
}

type EtiquetaProps = {
  texto: string;
  color?: "verde" | "amarillo" | "rojo" | "gris" | "azul";
};

const COLORES_ETIQUETA = {
  verde: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  amarillo: "bg-amber-50 text-amber-700 ring-amber-600/20",
  rojo: "bg-red-50 text-red-700 ring-red-600/20",
  gris: "bg-slate-100 text-slate-600 ring-slate-500/20",
  azul: "bg-sky-50 text-sky-700 ring-sky-600/20",
};

export function Etiqueta({ texto, color = "gris" }: EtiquetaProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${COLORES_ETIQUETA[color]}`}
    >
      {texto}
    </span>
  );
}

type VacioProps = {
  mensaje: string;
  accion?: ReactNode;
};

export function Vacio({ mensaje, accion }: VacioProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
      <p className="text-sm text-slate-500">{mensaje}</p>
      {accion}
    </div>
  );
}

type ModalProps = {
  titulo: string;
  abierto: boolean;
  onCerrar: () => void;
  children: ReactNode;
};

export function Modal({ titulo, abierto, onCerrar, children }: ModalProps) {
  if (!abierto) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/40"
        onClick={onCerrar}
        aria-hidden
      />
      <div className="relative z-10 w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{titulo}</h2>
          <button
            onClick={onCerrar}
            className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

type AvisoProps = {
  tipo: "error" | "exito";
  mensaje: string;
};

export function Aviso({ tipo, mensaje }: AvisoProps) {
  if (!mensaje) return null;
  return (
    <div
      className={`rounded-lg border p-3 text-sm ${
        tipo === "error"
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-emerald-200 bg-emerald-50 text-emerald-700"
      }`}
    >
      {mensaje}
    </div>
  );
}

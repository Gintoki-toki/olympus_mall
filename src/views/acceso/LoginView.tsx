"use client";

// VISTA: formulario de acceso; valida con el controlador

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Store, Lock, User } from "lucide-react";
import { iniciarSesion } from "../../controllers/acceso.controller";

export default function LoginView() {
  const router = useRouter();

  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    setMensaje("");

    // Pequeña pausa para dar respuesta visual al usuario
    setCargando(true);
    setTimeout(() => {
      const error = iniciarSesion(usuario, clave);
      if (error === "") {
        router.push("/inicio");
      } else {
        setMensaje(error);
        setCargando(false);
      }
    }, 400);
  }

  return (
    <form onSubmit={enviar} className="mt-8 space-y-5">
      {mensaje !== "" && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {mensaje}
        </div>
      )}

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-700">
          Nombre de usuario <span className="text-red-500">*</span>
        </span>
        <div className="relative">
          <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={usuario}
            required
            onChange={(e) => setUsuario(e.target.value)}
            placeholder="propietario"
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
          />
        </div>
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-700">
          Contraseña <span className="text-red-500">*</span>
        </span>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="password"
            value={clave}
            required
            onChange={(e) => setClave(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
          />
        </div>
      </label>

      <button
        type="submit"
        disabled={cargando}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        {cargando ? "Verificando…" : "Acceder al panel"}
      </button>

      <p className="text-center text-sm text-slate-500">
        <Link href="/recuperar" className="font-medium text-slate-900 underline underline-offset-4 hover:text-slate-600">
          Reiniciar su contraseña
        </Link>
      </p>

      <p className="flex items-center justify-center gap-1.5 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
        <Store className="h-3.5 w-3.5" />
        Acceso exclusivo para el propietario del centro comercial
      </p>
    </form>
  );
}

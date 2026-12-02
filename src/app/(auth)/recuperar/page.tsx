"use client";

import { useState } from "react";
import Link from "next/link";
import { Store, ArrowLeft } from "lucide-react";
import { Campo, Aviso, Boton } from "../../../views/componentes/ui";

export default function PaginaRecuperar() {
  const [usuario, setUsuario] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [enviado, setEnviado] = useState(false);

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (usuario.trim() === "") {
      setEnviado(false);
      setMensaje("Escriba su nombre de usuario");
      return;
    }
    setMensaje("");
    setEnviado(true);
  }

  return (
    <main className="flex min-h-screen flex-col bg-slate-100">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-12">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 shadow-lg">
            <Store className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Recuperar contraseña</h1>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          {enviado ? (
            <div className="space-y-4 text-center">
              <Aviso
                tipo="exito"
                mensaje="Si el usuario existe, se enviaron instrucciones para restablecer la contraseña."
              />
              <Link
                href="/login"
                className="inline-flex w-full items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
              >
                Volver a iniciar sesión
              </Link>
            </div>
          ) : (
            <form onSubmit={enviar} className="space-y-4">
              <Aviso tipo="error" mensaje={mensaje} />
              <Campo etiqueta="Nombre de usuario" value={usuario} onChange={setUsuario} requerido placeholder="propietario" />
              <Boton type="submit" className="w-full">Enviar instrucciones</Boton>
            </form>
          )}
        </div>

        <p className="mt-6 text-center text-sm">
          <Link href="/login" className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-800">
            <ArrowLeft className="h-4 w-4" /> Volver a iniciar sesión
          </Link>
        </p>
      </div>
    </main>
  );
}

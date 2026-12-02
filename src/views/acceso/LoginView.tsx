"use client";

// VISTA: solo muestra el formulario y le pasa los datos al controlador

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { iniciarSesion } from "../../controllers/acceso.controller";

export default function LoginView() {
  const router = useRouter();

  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [mensaje, setMensaje] = useState("");

  function enviar(e: React.FormEvent) {
    e.preventDefault();

    // La vista le pregunta al controlador si los datos son correctos
    const error = iniciarSesion(usuario, clave);

    if (error === "") {
      router.push("/inicio");
    } else {
      setMensaje(error);
    }
  }

  return (
    <form onSubmit={enviar} className="mt-8">
      {mensaje !== "" && (
        <p className="mb-4 rounded border border-red-400 bg-red-100 p-3 text-red-700">
          {mensaje}
        </p>
      )}

      <label className="block text-lg">Nombre de usuario *</label>
      <input
        type="text"
        value={usuario}
        onChange={(e) => setUsuario(e.target.value)}
        className="mb-6 mt-2 w-full rounded border border-gray-400 p-3"
      />

      <label className="block text-lg">Contraseña *</label>
      <input
        type="password"
        value={clave}
        onChange={(e) => setClave(e.target.value)}
        className="mb-6 mt-2 w-full rounded border border-gray-400 p-3"
      />

      <button
        type="submit"
        className="rounded-full bg-blue-800 px-8 py-3 text-white hover:bg-blue-900"
      >
        Acceder
      </button>

      <p className="mt-6">
        <Link href="/recuperar" className="text-blue-700 underline">
          Reiniciar su contraseña
        </Link>
      </p>
    </form>
  );
}
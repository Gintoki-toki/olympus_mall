"use client";

// VISTA: perfil del propietario (datos de la cuenta de acceso)

import { useState } from "react";
import { Store, Check } from "lucide-react";
import { iniciarSesion } from "../../controllers/acceso.controller";
import { usuarioDePrueba } from "../../models/usuario.model";
import { Campo, Tarjeta, Aviso, Boton } from "../componentes/ui";

export default function PerfilView() {
  const [usuario, setUsuario] = useState(usuarioDePrueba.nombre);
  const [claveActual, setClaveActual] = useState("");
  const [claveNueva, setClaveNueva] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [tipo, setTipo] = useState<"error" | "exito">("error");

  function guardar() {
    const errorSesion = iniciarSesion(usuarioDePrueba.nombre, claveActual);
    if (errorSesion !== "") {
      setTipo("error");
      setMensaje("La contraseña actual no es correcta");
      return;
    }
    if (claveNueva !== "" && claveNueva.length < 8) {
      setTipo("error");
      setMensaje("La nueva contraseña debe tener al menos 8 caracteres");
      return;
    }
    setTipo("exito");
    setMensaje("Los datos se guardaron correctamente (demostración: la contraseña no se modifica en esta versión)");
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Mi perfil</h1>
        <p className="text-sm text-slate-500">Datos de la cuenta del propietario</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Tarjeta className="p-6 text-center lg:col-span-1">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-900">
            <Store className="h-9 w-9 text-white" />
          </div>
          <h2 className="mt-4 font-semibold text-slate-900">Propietario</h2>
          <p className="text-sm text-slate-500">Administrador del centro comercial</p>
        </Tarjeta>

        <Tarjeta className="p-6 lg:col-span-2">
          <h2 className="font-semibold text-slate-900">Datos de acceso</h2>
          <div className="mt-4 space-y-4">
            <Aviso tipo={tipo} mensaje={mensaje} />
            <Campo etiqueta="Usuario" value={usuario} onChange={setUsuario} />
            <Campo etiqueta="Contraseña actual" value={claveActual} onChange={setClaveActual} tipo="password" />
            <Campo etiqueta="Nueva contraseña" value={claveNueva} onChange={setClaveNueva} tipo="password" placeholder="Mínimo 8 caracteres" />
            <div className="flex justify-end">
              <Boton onClick={guardar}>
                <Check className="h-4 w-4" /> Guardar cambios
              </Boton>
            </div>
          </div>
        </Tarjeta>
      </div>
    </div>
  );
}

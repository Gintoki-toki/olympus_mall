// CONTROLADOR: tiene la logica del acceso (validar y comparar)

import { usuarioDePrueba } from "../models/usuario.model";

// Devuelve un texto con el error, o "" si todo esta bien
export function iniciarSesion(usuario: string, clave: string): string {
  if (usuario === "" || clave === "") {
    return "Debe llenar todos los campos";
  }

  if (usuario === usuarioDePrueba.nombre && clave === usuarioDePrueba.clave) {
    return "";
  }

  return "Usuario o contraseña incorrectos";
}
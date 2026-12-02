// MODELO: define como es un usuario y de donde salen los datos

export type Usuario = {
  nombre: string;
  clave: string;
};

// Usuario de prueba (despues se cambia por la base de datos)
export const usuarioDePrueba: Usuario = {
  nombre: "propietario",
  clave: "Olympus2026",
};
// Tipos de la base de datos (coinciden con las tablas de Supabase)

export type Zona = {
  id: string;
  nombre: string;
  descripcion: string | null;
  created_at: string;
};

export type Local = {
  id: string;
  zona_id: string | null;
  codigo: string;
  nombre: string | null;
  nivel: string | null;
  area_m2: number | null;
  estado: "disponible" | "ocupado" | "mantenimiento";
  created_at: string;
};

export type Inquilino = {
  id: string;
  nombre: string;
  documento: string | null;
  telefono: string | null;
  email: string | null;
  direccion: string | null;
  created_at: string;
};

export type Tienda = {
  id: string;
  inquilino_id: string;
  local_id: string | null;
  nombre: string;
  categoria: string | null;
  created_at: string;
};

export type Contrato = {
  id: string;
  inquilino_id: string;
  local_id: string | null;
  fecha_inicio: string;
  fecha_fin: string;
  monto_mensual: number;
  moneda: string;
  dia_pago: number;
  estado: "activo" | "vencido" | "cancelado" | "borrador";
  created_at: string;
};

export type Pago = {
  id: string;
  contrato_id: string;
  fecha_vencimiento: string;
  fecha_pago: string | null;
  monto: number;
  estado: "pendiente" | "pagado" | "atrasado" | "anulado";
  metodo_pago: string | null;
  referencia: string | null;
  created_at: string;
};

export type Producto = {
  id: string;
  tienda_id: string;
  nombre: string;
  sku: string | null;
  precio: number;
  stock: number;
  created_at: string;
};

export type Documento = {
  id: string;
  inquilino_id: string;
  titulo: string;
  tipo: string | null;
  url: string | null;
  vence: string | null;
  created_at: string;
};

export type Movimiento = {
  id: string;
  tipo: "ingreso" | "gasto";
  concepto: string;
  monto: number;
  fecha: string;
  categoria: string | null;
  created_at: string;
};

export type Notificacion = {
  id: string;
  titulo: string;
  mensaje: string | null;
  tipo: "info" | "alerta" | "recordatorio";
  leida: boolean;
  created_at: string;
};

export type Bitacora = {
  id: string;
  usuario: string | null;
  accion: string;
  detalle: string | null;
  created_at: string;
};

/*
# Create Olympus Mall database schema

1. Purpose
- Creates the initial database for Olympus Mall, a shopping-mall
  management app. Everything the panel pages need (zones, store
  units, tenants, contracts, payments, shops, products, documents,
  finances, notifications, activity log) lives here.

2. New Tables (all in the public schema)
- `zonas`: areas/sections of the mall (e.g. food court, north wing).
- `locales`: rentable store units, each belonging to a zone; has a
  code, floor, size in m2 and an estado (disponible / ocupado /
  mantenimiento).
- `inquilinos`: tenants — people or companies that rent units;
  name, tax id, contact info.
- `tiendas`: businesses operated by tenants, optionally located in
  a unit; category included.
- `contratos`: rental contracts linking a tenant with a unit; start
  and end dates, monthly amount, preferred payment day, estado
  (activo / vencido / cancelado / borrador).
- `pagos`: payments owed/made under a contract; due date, paid date,
  amount, estado (pendiente / pagado / atrasado / anulado), method
  and reference.
- `productos`: products sold by a shop (inventory); sku, price,
  stock.
- `documentos`: documents attached to a tenant (contracts scans,
  ids, permits); title, type, url, expiry date.
- `movimientos`: income and expense entries for the finances page;
  tipo (ingreso / gasto), concepto, monto, fecha, categoria.
- `notificaciones`: in-app notifications; title, message, tipo,
  read flag.
- `bitacora`: activity log of who did what.

3. Relationships
- `locales.zona_id` -> `zonas.id` (ON DELETE SET NULL)
- `tiendas.inquilino_id` -> `inquilinos.id` (ON DELETE CASCADE)
- `tiendas.local_id` -> `locales.id` (ON DELETE SET NULL)
- `contratos.inquilino_id` -> `inquilinos.id` (ON DELETE CASCADE)
- `contratos.local_id` -> `locales.id` (ON DELETE SET NULL)
- `pagos.contrato_id` -> `contratos.id` (ON DELETE CASCADE)
- `productos.tienda_id` -> `tiendas.id` (ON DELETE CASCADE)
- `documentos.inquilino_id` -> `inquilinos.id` (ON DELETE CASCADE)

4. Indexes
- Indexes on every foreign key column and on frequently filtered
  columns (estado fields, fechas, nombres).

5. Security
- Single-tenant app: the mall owner manages all data, there is no
  per-user data isolation and no ownership columns.
- Row Level Security enabled on every table.
- Policies allow `anon` and `authenticated` (the app runs on the
  anon key without sign-in) — the data is intentionally shared
  within this single mall.
- Grants limited to the verbs the app uses, for `anon`,
  `authenticated` and `service_role`.

6. Notes
- No destructive operations; safe to re-run on an empty database.
- Timestamps use timestamptz; money uses numeric(12,2).
*/

-- ============ ZONAS ============
CREATE TABLE IF NOT EXISTS zonas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL UNIQUE,
  descripcion text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ LOCALES ============
CREATE TABLE IF NOT EXISTS locales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  zona_id uuid REFERENCES zonas(id) ON DELETE SET NULL,
  codigo text NOT NULL UNIQUE,
  nombre text,
  nivel text,
  area_m2 numeric(10,2),
  estado text NOT NULL DEFAULT 'disponible'
    CHECK (estado IN ('disponible', 'ocupado', 'mantenimiento')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ INQUILINOS ============
CREATE TABLE IF NOT EXISTS inquilinos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  documento text,
  telefono text,
  email text,
  direccion text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ TIENDAS ============
CREATE TABLE IF NOT EXISTS tiendas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  inquilino_id uuid NOT NULL REFERENCES inquilinos(id) ON DELETE CASCADE,
  local_id uuid REFERENCES locales(id) ON DELETE SET NULL,
  nombre text NOT NULL,
  categoria text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ CONTRATOS ============
CREATE TABLE IF NOT EXISTS contratos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  inquilino_id uuid NOT NULL REFERENCES inquilinos(id) ON DELETE CASCADE,
  local_id uuid REFERENCES locales(id) ON DELETE SET NULL,
  fecha_inicio date NOT NULL,
  fecha_fin date NOT NULL,
  monto_mensual numeric(12,2) NOT NULL,
  moneda text NOT NULL DEFAULT 'USD',
  dia_pago int NOT NULL DEFAULT 5 CHECK (dia_pago BETWEEN 1 AND 28),
  estado text NOT NULL DEFAULT 'activo'
    CHECK (estado IN ('activo', 'vencido', 'cancelado', 'borrador')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ PAGOS ============
CREATE TABLE IF NOT EXISTS pagos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contrato_id uuid NOT NULL REFERENCES contratos(id) ON DELETE CASCADE,
  fecha_vencimiento date NOT NULL,
  fecha_pago date,
  monto numeric(12,2) NOT NULL,
  estado text NOT NULL DEFAULT 'pendiente'
    CHECK (estado IN ('pendiente', 'pagado', 'atrasado', 'anulado')),
  metodo_pago text,
  referencia text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ PRODUCTOS ============
CREATE TABLE IF NOT EXISTS productos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tienda_id uuid NOT NULL REFERENCES tiendas(id) ON DELETE CASCADE,
  nombre text NOT NULL,
  sku text,
  precio numeric(12,2) NOT NULL DEFAULT 0,
  stock int NOT NULL DEFAULT 0 CHECK (stock >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ DOCUMENTOS ============
CREATE TABLE IF NOT EXISTS documentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  inquilino_id uuid NOT NULL REFERENCES inquilinos(id) ON DELETE CASCADE,
  titulo text NOT NULL,
  tipo text,
  url text,
  vence date,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ MOVIMIENTOS ============
CREATE TABLE IF NOT EXISTS movimientos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo text NOT NULL CHECK (tipo IN ('ingreso', 'gasto')),
  concepto text NOT NULL,
  monto numeric(12,2) NOT NULL CHECK (monto >= 0),
  fecha date NOT NULL DEFAULT current_date,
  categoria text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ NOTIFICACIONES ============
CREATE TABLE IF NOT EXISTS notificaciones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  mensaje text,
  tipo text NOT NULL DEFAULT 'info'
    CHECK (tipo IN ('info', 'alerta', 'recordatorio')),
  leida boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ BITACORA ============
CREATE TABLE IF NOT EXISTS bitacora (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario text,
  accion text NOT NULL,
  detalle text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ INDEXES ============
CREATE INDEX IF NOT EXISTS idx_locales_zona ON locales(zona_id);
CREATE INDEX IF NOT EXISTS idx_locales_estado ON locales(estado);
CREATE INDEX IF NOT EXISTS idx_tiendas_inquilino ON tiendas(inquilino_id);
CREATE INDEX IF NOT EXISTS idx_tiendas_local ON tiendas(local_id);
CREATE INDEX IF NOT EXISTS idx_contratos_inquilino ON contratos(inquilino_id);
CREATE INDEX IF NOT EXISTS idx_contratos_local ON contratos(local_id);
CREATE INDEX IF NOT EXISTS idx_contratos_estado ON contratos(estado);
CREATE INDEX IF NOT EXISTS idx_pagos_contrato ON pagos(contrato_id);
CREATE INDEX IF NOT EXISTS idx_pagos_estado ON pagos(estado);
CREATE INDEX IF NOT EXISTS idx_pagos_vencimiento ON pagos(fecha_vencimiento);
CREATE INDEX IF NOT EXISTS idx_productos_tienda ON productos(tienda_id);
CREATE INDEX IF NOT EXISTS idx_documentos_inquilino ON documentos(inquilino_id);
CREATE INDEX IF NOT EXISTS idx_movimientos_fecha ON movimientos(fecha);
CREATE INDEX IF NOT EXISTS idx_movimientos_tipo ON movimientos(tipo);

-- ============ ROW LEVEL SECURITY ============
ALTER TABLE zonas ENABLE ROW LEVEL SECURITY;
ALTER TABLE locales ENABLE ROW LEVEL SECURITY;
ALTER TABLE inquilinos ENABLE ROW LEVEL SECURITY;
ALTER TABLE tiendas ENABLE ROW LEVEL SECURITY;
ALTER TABLE contratos ENABLE ROW LEVEL SECURITY;
ALTER TABLE pagos ENABLE ROW LEVEL SECURITY;
ALTER TABLE productos ENABLE ROW LEVEL SECURITY;
ALTER TABLE documentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE movimientos ENABLE ROW LEVEL SECURITY;
ALTER TABLE notificaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE bitacora ENABLE ROW LEVEL SECURITY;

-- Single-tenant, no sign-in: the data is intentionally shared, so
-- anon + authenticated may read and write everything.

DROP POLICY IF EXISTS "zonas_select" ON zonas;
CREATE POLICY "zonas_select" ON zonas FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "zonas_insert" ON zonas;
CREATE POLICY "zonas_insert" ON zonas FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "zonas_update" ON zonas;
CREATE POLICY "zonas_update" ON zonas FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "zonas_delete" ON zonas;
CREATE POLICY "zonas_delete" ON zonas FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "locales_select" ON locales;
CREATE POLICY "locales_select" ON locales FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "locales_insert" ON locales;
CREATE POLICY "locales_insert" ON locales FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "locales_update" ON locales;
CREATE POLICY "locales_update" ON locales FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "locales_delete" ON locales;
CREATE POLICY "locales_delete" ON locales FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "inquilinos_select" ON inquilinos;
CREATE POLICY "inquilinos_select" ON inquilinos FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "inquilinos_insert" ON inquilinos;
CREATE POLICY "inquilinos_insert" ON inquilinos FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "inquilinos_update" ON inquilinos;
CREATE POLICY "inquilinos_update" ON inquilinos FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "inquilinos_delete" ON inquilinos;
CREATE POLICY "inquilinos_delete" ON inquilinos FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "tiendas_select" ON tiendas;
CREATE POLICY "tiendas_select" ON tiendas FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "tiendas_insert" ON tiendas;
CREATE POLICY "tiendas_insert" ON tiendas FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "tiendas_update" ON tiendas;
CREATE POLICY "tiendas_update" ON tiendas FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "tiendas_delete" ON tiendas;
CREATE POLICY "tiendas_delete" ON tiendas FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "contratos_select" ON contratos;
CREATE POLICY "contratos_select" ON contratos FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "contratos_insert" ON contratos;
CREATE POLICY "contratos_insert" ON contratos FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "contratos_update" ON contratos;
CREATE POLICY "contratos_update" ON contratos FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "contratos_delete" ON contratos;
CREATE POLICY "contratos_delete" ON contratos FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "pagos_select" ON pagos;
CREATE POLICY "pagos_select" ON pagos FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "pagos_insert" ON pagos;
CREATE POLICY "pagos_insert" ON pagos FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "pagos_update" ON pagos;
CREATE POLICY "pagos_update" ON pagos FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "pagos_delete" ON pagos;
CREATE POLICY "pagos_delete" ON pagos FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "productos_select" ON productos;
CREATE POLICY "productos_select" ON productos FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "productos_insert" ON productos;
CREATE POLICY "productos_insert" ON productos FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "productos_update" ON productos;
CREATE POLICY "productos_update" ON productos FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "productos_delete" ON productos;
CREATE POLICY "productos_delete" ON productos FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "documentos_select" ON documentos;
CREATE POLICY "documentos_select" ON documentos FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "documentos_insert" ON documentos;
CREATE POLICY "documentos_insert" ON documentos FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "documentos_update" ON documentos;
CREATE POLICY "documentos_update" ON documentos FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "documentos_delete" ON documentos;
CREATE POLICY "documentos_delete" ON documentos FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "movimientos_select" ON movimientos;
CREATE POLICY "movimientos_select" ON movimientos FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "movimientos_insert" ON movimientos;
CREATE POLICY "movimientos_insert" ON movimientos FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "movimientos_update" ON movimientos;
CREATE POLICY "movimientos_update" ON movimientos FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "movimientos_delete" ON movimientos;
CREATE POLICY "movimientos_delete" ON movimientos FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "notificaciones_select" ON notificaciones;
CREATE POLICY "notificaciones_select" ON notificaciones FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "notificaciones_insert" ON notificaciones;
CREATE POLICY "notificaciones_insert" ON notificaciones FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "notificaciones_update" ON notificaciones;
CREATE POLICY "notificaciones_update" ON notificaciones FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "notificaciones_delete" ON notificaciones;
CREATE POLICY "notificaciones_delete" ON notificaciones FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "bitacora_select" ON bitacora;
CREATE POLICY "bitacora_select" ON bitacora FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "bitacora_insert" ON bitacora;
CREATE POLICY "bitacora_insert" ON bitacora FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "bitacora_update" ON bitacora;
CREATE POLICY "bitacora_update" ON bitacora FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "bitacora_delete" ON bitacora;
CREATE POLICY "bitacora_delete" ON bitacora FOR DELETE
TO anon, authenticated USING (true);

-- ============ GRANTS ============
GRANT SELECT, INSERT, UPDATE, DELETE ON
  zonas, locales, inquilinos, tiendas, contratos, pagos,
  productos, documentos, movimientos, notificaciones, bitacora
TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON
  zonas, locales, inquilinos, tiendas, contratos, pagos,
  productos, documentos, movimientos, notificaciones, bitacora
TO service_role;

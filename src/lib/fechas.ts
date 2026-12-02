// Utilidades de fechas en español

const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

// "2026-01-15" -> "15 de enero de 2026"
export function fechaLarga(fecha: string): string {
  const [y, m, d] = fecha.split("-").map(Number);
  if (!y || !m || !d) return fecha;
  return `${d} de ${MESES[m - 1]} de ${y}`;
}

// "2026-01-15" -> "15 ene 2026"
export function fechaCorta(fecha: string): string {
  const [y, m, d] = fecha.split("-").map(Number);
  if (!y || !m || !d) return fecha;
  return `${d} ${MESES[m - 1].slice(0, 3)} ${y}`;
}

// Fecha de hoy en formato "YYYY-MM-DD" (hora local)
export function hoyISO(): string {
  const h = new Date();
  const mes = String(h.getMonth() + 1).padStart(2, "0");
  const dia = String(h.getDate()).padStart(2, "0");
  return `${h.getFullYear()}-${mes}-${dia}`;
}

// ¿La fecha ya pasó? (comparando solo el día)
export function estaVencida(fecha: string): boolean {
  return fecha < hoyISO();
}

export function formatearDinero(monto: number, moneda = "USD"): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: moneda,
  }).format(monto);
}

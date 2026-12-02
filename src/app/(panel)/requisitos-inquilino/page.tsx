import Link from "next/link";
import { ClipboardList, CheckCircle2, ArrowLeft } from "lucide-react";

const REQUISITOS = [
  "Cédula de identidad o pasaporte vigente",
  "RIF de la empresa (si aplica)",
  "Referencias comerciales y personales",
  "Comprobante de dirección fiscal",
  "Depósito de seguridad equivalente a dos meses",
  "Datos de la persona autorizada para firmar el contrato",
];

export default function Page() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Requisitos del inquilino</h1>
        <p className="text-sm text-slate-500">Documentos y condiciones para alquilar un local</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
            <ClipboardList className="h-5 w-5 text-slate-600" />
          </div>
          <h2 className="font-semibold text-slate-900">Lista de requisitos</h2>
        </div>
        <ul className="mt-4 space-y-3">
          {REQUISITOS.map((r) => (
            <li key={r} className="flex items-start gap-2 text-sm text-slate-600">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              {r}
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-6 text-sm">
        <Link href="/inquilinos" className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-800">
          <ArrowLeft className="h-4 w-4" /> Ir a inquilinos
        </Link>
      </p>
    </div>
  );
}

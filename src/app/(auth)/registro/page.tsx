import Link from "next/link";
import { Store, ArrowLeft } from "lucide-react";

export default function PaginaRegistro() {
  return (
    <main className="flex min-h-screen flex-col bg-slate-100">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-12">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 shadow-lg">
            <Store className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Olympus Mall</h1>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Registrar propietario</h2>
          <p className="mt-2 text-sm text-slate-500">
            Este panel ya tiene un propietario con acceso configurado, por lo que no
            se permiten registros adicionales.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
          >
            Ir a iniciar sesión
          </Link>
        </div>
        <p className="mt-6 text-center text-sm">
          <Link href="/" className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-800">
            <ArrowLeft className="h-4 w-4" /> Volver al inicio
          </Link>
        </p>
      </div>
    </main>
  );
}

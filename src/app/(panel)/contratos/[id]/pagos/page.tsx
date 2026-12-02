import { Suspense } from "react";
import PagosDeContratoView from "../../../../../views/panel/PagosDeContratoView";

export default function Page() {
  return (
    <Suspense fallback={<p className="py-12 text-center text-sm text-slate-500">Cargando…</p>}>
      <PagosDeContratoView />
    </Suspense>
  );
}

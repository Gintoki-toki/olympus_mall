import { Suspense } from "react";
import DocumentosInquilinoView from "../../../../../views/panel/DocumentosInquilinoView";

export default function Page() {
  return (
    <Suspense fallback={<p className="py-12 text-center text-sm text-slate-500">Cargando…</p>}>
      <DocumentosInquilinoView />
    </Suspense>
  );
}

import { Suspense, type ReactNode } from "react";
import MenuLateral from "../../views/panel/MenuLateral";

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <Suspense fallback={null}>
        <MenuLateral />
      </Suspense>
      <main className="px-4 py-16 sm:px-8 lg:ml-60 lg:py-8">
        <div className="mx-auto max-w-6xl">
          <Suspense fallback={<p className="py-12 text-center text-sm text-slate-500">Cargando…</p>}>
            {children}
          </Suspense>
        </div>
      </main>
    </div>
  );
}

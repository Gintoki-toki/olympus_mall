"use client";

// VISTA: barra lateral con la navegación del panel

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Store, LayoutDashboard, Map, Building2, Users, ShoppingBag,
  FileText, CreditCard, Package, Wallet, Bell, ClipboardList,
  ScrollText, Menu, X, LogOut,
} from "lucide-react";

const ENLACES = [
  { href: "/inicio", texto: "Inicio", icono: LayoutDashboard },
  { href: "/zonas", texto: "Zonas", icono: Map },
  { href: "/locales", texto: "Locales", icono: Building2 },
  { href: "/inquilinos", texto: "Inquilinos", icono: Users },
  { href: "/tiendas", texto: "Tiendas", icono: ShoppingBag },
  { href: "/contratos", texto: "Contratos", icono: FileText },
  { href: "/pagos", texto: "Pagos", icono: CreditCard },
  { href: "/productos", texto: "Productos", icono: Package },
  { href: "/finanzas", texto: "Finanzas", icono: Wallet },
  { href: "/cartera", texto: "Cartera en mora", icono: ClipboardList },
  { href: "/notificaciones", texto: "Notificaciones", icono: Bell },
  { href: "/bitacora", texto: "Bitácora", icono: ScrollText },
];

export default function MenuLateral() {
  const ruta = usePathname();
  const [abierto, setAbierto] = useState(false);

  const contenido = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-700">
          <Store className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-sm font-bold text-white">Olympus Mall</p>
          <p className="text-xs text-slate-400">Panel de gestión</p>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {ENLACES.map(({ href, texto, icono: Icono }) => {
          const activo = ruta === href || ruta.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setAbierto(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                activo
                  ? "bg-slate-700 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icono className="h-4 w-4 shrink-0" />
              {texto}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 px-3 py-4">
        <Link
          href="/perfil"
          onClick={() => setAbierto(false)}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-600 text-xs font-bold text-white">
            P
          </div>
          Propietario
        </Link>
        <Link
          href="/login"
          onClick={() => setAbierto(false)}
          className="mt-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Cerrar sesión
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Botón hamburguesa (móvil) */}
      <button
        onClick={() => setAbierto(true)}
        className="fixed left-4 top-4 z-40 rounded-lg bg-slate-900 p-2 text-white shadow-md lg:hidden"
        aria-label="Abrir menú"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Móvil: cajón superpuesto */}
      {abierto && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/50"
            onClick={() => setAbierto(false)}
            aria-hidden
          />
          <aside className="absolute left-0 top-0 h-full w-64 bg-slate-900 shadow-xl">
            <button
              onClick={() => setAbierto(false)}
              className="absolute right-3 top-4 rounded-lg p-1 text-slate-400 hover:text-white"
              aria-label="Cerrar menú"
            >
              <X className="h-5 w-5" />
            </button>
            {contenido}
          </aside>
        </div>
      )}

      {/* Escritorio: barra fija */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 bg-slate-900 lg:block">
        {contenido}
      </aside>
    </>
  );
}

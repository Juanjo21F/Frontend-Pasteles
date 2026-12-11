import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { BarChart3, Cake, LogOut, ReceiptText, ShoppingBag, UserCog, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cerrarSesion, esAdmin } from "@/shared/auth/session";
import { useSesion } from "@/shared/auth/useSesion";

interface Item { a: string; texto: string; icono: LucideIcon; admin?: boolean }

const ITEMS: Item[] = [
  { a: "/vitrina", texto: "Vitrina", icono: Cake },
  { a: "/venta", texto: "Nueva venta", icono: ShoppingBag },
  { a: "/clientes", texto: "Clientes", icono: Users },
  { a: "/facturas", texto: "Facturas", icono: ReceiptText },
  { a: "/reporte", texto: "Reporte mensual", icono: BarChart3, admin: true },
  { a: "/usuarios", texto: "Usuarios", icono: UserCog, admin: true },
];

export function AppLayout() {
  const sesion = useSesion();
  const admin = esAdmin(sesion);
  const items = ITEMS.filter(i => !i.admin || admin);
  const navegar = useNavigate();
  const salir = () => { navegar("/login", { replace: true }); cerrarSesion(); };

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
      <aside className="bg-cacao text-azucar lg:sticky lg:top-0 lg:h-screen flex lg:flex-col">
        <div className="hidden sm:flex items-center gap-3 px-5 h-16 lg:h-20 shrink-0">
          <img src="/favicon.svg" alt="" className="h-8 w-8" />
          <span className="font-display text-[17px] font-semibold text-white hidden sm:block">CakeManager</span>
        </div>
        <nav aria-label="Secciones" className="flex lg:flex-col gap-1 px-2 sm:px-3 h-16 lg:h-auto overflow-x-auto lg:overflow-visible flex-1 items-center lg:items-stretch">
          {items.map(({ a, texto, icono: Icono }) => (
            <NavLink key={a} to={a}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-2.5 sm:px-3 h-10 shrink-0 text-[14.5px] whitespace-nowrap transition-colors
                 ${isActive ? "bg-frambuesa text-white font-semibold" : "text-cacao-300 hover:text-white hover:bg-cacao-700"}`}>
              <Icono className="h-[18px] w-[18px] shrink-0" aria-hidden />
              <span className="hidden md:inline">{texto}</span>
            </NavLink>
          ))}
        </nav>
        <div className="hidden lg:block px-5 py-5 border-t border-cacao-700">
          <p className="text-white font-medium truncate">{sesion?.usuario}</p>
          <p className="text-[13px] text-cacao-300">{admin ? "Administrador" : "Vendedor"}</p>
          <button onClick={salir}
            className="mt-3 inline-flex items-center gap-2 text-[13.5px] text-cacao-300 hover:text-white">
            <LogOut className="h-4 w-4" aria-hidden /> Cerrar sesión
          </button>
        </div>
        <button onClick={salir} aria-label="Cerrar sesión"
          className="lg:hidden grid place-items-center h-16 w-14 text-cacao-300 hover:text-white">
          <LogOut className="h-5 w-5" />
        </button>
      </aside>
      <main className="px-5 sm:px-8 lg:px-12 py-8 lg:py-12 max-w-[1280px] w-full">
        <Outlet />
      </main>
    </div>
  );
}

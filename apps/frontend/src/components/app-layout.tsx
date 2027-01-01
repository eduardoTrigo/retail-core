import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router";
import {
  Boxes,
  ChartNoAxesCombined,
  House,
  Menu,
  Package,
  Receipt,
  Settings,
  ShoppingCart,
  Store,
  SunMoon,
  Truck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/use-theme";

const futureModules = [
  { label: "Punto de venta", icon: ShoppingCart },
  { label: "Productos", icon: Package },
  { label: "Inventario", icon: Boxes },
  { label: "Cajas", icon: Wallet },
  { label: "Clientes", icon: Users },
  { label: "Compras", icon: Truck },
  { label: "Gastos", icon: Receipt },
  { label: "Reportes", icon: ChartNoAxesCombined },
  { label: "Configuración", icon: Settings },
];

export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { preference, changePreference } = useTheme();

  function closeNavigation() {
    if (menuOpen) {
      setMenuOpen(false);
      document.getElementById("main-content")?.focus();
    }
  }

  return (
    <div className="min-h-svh">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-card focus:p-3"
      >
        Ir al contenido principal
      </a>
      <header className="flex min-h-16 flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-3 py-2 sm:gap-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Button
            variant="outline"
            className="size-11 px-0 lg:hidden"
            aria-label={menuOpen ? "Cerrar navegación" : "Abrir navegación"}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
          <Link
            to="/"
            aria-label="RetailCore, inicio"
            className="flex items-center gap-2 rounded-md"
            onClick={closeNavigation}
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground sm:size-10">
              <Store className="size-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col">
              <span className="text-lg leading-tight font-bold tracking-tight">
                RetailCore
              </span>
              <span className="text-[11px] text-muted-foreground sm:hidden">
                En desarrollo
              </span>
              <span className="hidden text-xs text-muted-foreground sm:block">
                Gestión comercial
              </span>
            </span>
          </Link>
        </div>
        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          <Badge variant="primary" className="hidden sm:inline-flex">
            <span
              className="size-1.5 rounded-full bg-current"
              aria-hidden="true"
            />
            En desarrollo
          </Badge>
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <SunMoon aria-hidden="true" className="size-4" />
            <span className="sr-only">Tema</span>
            <select
              className="min-h-11 rounded-lg border border-border bg-card px-2 text-sm font-medium text-foreground sm:px-3"
              value={preference}
              onChange={(event) => changePreference(event.target.value)}
            >
              <option value="system">Sistema</option>
              <option value="light">Claro</option>
              <option value="dark">Oscuro</option>
            </select>
          </label>
        </div>
      </header>

      <div className="lg:grid lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[15.5rem_minmax(0,1fr)]">
        <aside
          id="main-navigation"
          className={`${menuOpen ? "block" : "hidden"} border-b border-border bg-sidebar px-3 py-5 lg:block lg:border-r lg:border-b-0 lg:px-4`}
        >
          <nav aria-label="Navegación principal">
            <NavLink
              to="/"
              end
              onClick={closeNavigation}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold ${isActive ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted"}`
              }
            >
              <House className="size-5" aria-hidden="true" />
              Inicio
            </NavLink>
            <p className="mt-7 mb-2 px-3 text-xs font-semibold text-muted-foreground">
              Módulos pendientes
            </p>
            <ul className="space-y-0.5">
              {futureModules.map(({ label, icon: Icon }) => (
                <li key={label}>
                  <span
                    className="flex min-h-10 items-center gap-3 px-3 text-sm text-muted-foreground"
                    aria-disabled="true"
                  >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    {label}
                    <span className="sr-only"> (pendiente)</span>
                  </span>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <main
          id="main-content"
          tabIndex={-1}
          className="min-w-0 px-4 py-7 sm:px-8 sm:py-10 lg:px-10"
        >
          <div className="mx-auto max-w-5xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

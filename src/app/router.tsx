import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { Esqueleto } from "@/shared/ui/Cargando";
import { LoginPage } from "@/features/login/LoginPage";
import { AppLayout } from "./layout/AppLayout";
import { ConSesion, SoloAdmin } from "./Guardas";
import { VitrinaPage } from "@/features/productos/VitrinaPage";
import { ClientesPage } from "@/features/clientes/ClientesPage";
import { VentaPage } from "@/features/ventas/VentaPage";
import { FacturasPage } from "@/features/facturas/FacturasPage";
import { UsuariosPage } from "@/features/usuarios/UsuariosPage";

// El reporte trae Recharts: se descarga solo cuando un administrador lo abre.
const ReportePage = lazy(() => import("@/features/reportes/ReportePage").then(m => ({ default: m.ReportePage })));
const reporte = <Suspense fallback={<Esqueleto className="h-96" />}><ReportePage /></Suspense>;

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    element: <ConSesion />,
    children: [{
      element: <AppLayout />,
      children: [
        { index: true, element: <Navigate to="/vitrina" replace /> },
        { path: "vitrina", element: <VitrinaPage /> },
        { path: "venta", element: <VentaPage /> },
        { path: "clientes", element: <ClientesPage /> },
        { path: "facturas", element: <FacturasPage /> },
        {
          element: <SoloAdmin />,
          children: [
            { path: "reporte", element: reporte },
            { path: "usuarios", element: <UsuariosPage /> },
          ],
        },
        { path: "*", element: <Navigate to="/vitrina" replace /> },
      ],
    }],
  },
]);

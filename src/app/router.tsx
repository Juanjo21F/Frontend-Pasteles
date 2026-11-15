import { createBrowserRouter, Navigate } from "react-router-dom";
import { LoginPage } from "@/features/login/LoginPage";
import { AppLayout } from "./layout/AppLayout";
import { ConSesion, SoloAdmin } from "./Guardas";
import { EnConstruccion } from "./EnConstruccion";
import { VitrinaPage } from "@/features/productos/VitrinaPage";
import { ClientesPage } from "@/features/clientes/ClientesPage";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    element: <ConSesion />,
    children: [{
      element: <AppLayout />,
      children: [
        { index: true, element: <Navigate to="/vitrina" replace /> },
        { path: "vitrina", element: <VitrinaPage /> },
        { path: "venta", element: <EnConstruccion titulo="Nueva venta" que="Elige el cliente y los productos, mira el ticket armarse y emite la factura." /> },
        { path: "clientes", element: <ClientesPage /> },
        { path: "facturas", element: <EnConstruccion titulo="Facturas" que="Consulta, imprime y anula facturas." /> },
        {
          element: <SoloAdmin />,
          children: [
            { path: "reporte", element: <EnConstruccion titulo="Reporte mensual" que="Productos más vendidos e ingresos del mes." /> },
            { path: "usuarios", element: <EnConstruccion titulo="Usuarios" que="Registra usuarios y asígnales el rol de administrador." /> },
          ],
        },
        { path: "*", element: <Navigate to="/vitrina" replace /> },
      ],
    }],
  },
]);

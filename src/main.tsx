import React, { useEffect } from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { router } from "./app/router";
import { ProveedorNotificaciones } from "./shared/ui/Notificaciones";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/figtree";
import "@fontsource/courier-prime/400.css";
import "@fontsource/courier-prime/700.css";
import "./index.css";

const consultas = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 20_000, refetchOnWindowFocus: false } },
});

/** Si una petición devuelve 401, la sesión se cierra y se vuelve al login avisando que expiró. */
function AlExpirar() {
  useEffect(() => {
    const manejar = (e: Event) => {
      if ((e as CustomEvent).detail === "expirada" && location.pathname !== "/login") {
        consultas.clear();
        router.navigate("/login?expirada=1", { replace: true });
      }
    };
    window.addEventListener("sesion-cambio", manejar);
    return () => window.removeEventListener("sesion-cambio", manejar);
  }, []);
  return null;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={consultas}>
      <AlExpirar />
      <ProveedorNotificaciones>
        <RouterProvider router={router} />
      </ProveedorNotificaciones>
    </QueryClientProvider>
  </React.StrictMode>,
);

import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { esAdmin } from "@/shared/auth/session";
import { useSesion } from "@/shared/auth/useSesion";
import { Vacio } from "@/shared/ui/Vacio";

/** Exige sesión; si no hay, lleva al login y vuelve a la página pedida después. */
export function ConSesion() {
  const sesion = useSesion();
  const ubicacion = useLocation();
  if (!sesion) return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />;
  return <Outlet />;
}

/** Solo administradores. El backend también lo exige (403); esto evita mostrar pantallas que fallarían. */
export function SoloAdmin() {
  const sesion = useSesion();
  if (!esAdmin(sesion)) {
    return (
      <Vacio icono={ShieldAlert} titulo="Esta sección es para administradores">
        Pide a un administrador que te asigne el rol si necesitas entrar aquí.
      </Vacio>
    );
  }
  return <Outlet />;
}

import { useEffect, useState } from "react";
import { sesionActual, type Sesion } from "./session";

/** Sesión actual, actualizada cuando se inicia o cierra sesión, o cuando el token expira. */
export function useSesion(): Sesion | null {
  const [sesion, setSesion] = useState(sesionActual);
  useEffect(() => {
    const actualizar = () => setSesion(sesionActual());
    window.addEventListener("sesion-cambio", actualizar);
    const t = window.setInterval(actualizar, 30_000);
    return () => { window.removeEventListener("sesion-cambio", actualizar); window.clearInterval(t); };
  }, []);
  return sesion;
}

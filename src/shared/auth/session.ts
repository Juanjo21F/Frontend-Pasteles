// Sesión: el token de AuthCore vive en sessionStorage (se borra al cerrar la pestaña).
// Los roles se leen del propio JWT solo para mostrar u ocultar opciones; quien decide es el backend.

const CLAVE = "pasteleria.token";

export type Rol = "ADMIN" | "USER";

export interface Sesion {
  token: string;
  usuario: string;
  roles: Rol[];
  expiraEn: number; // milisegundos epoch
}

function decodificar(token: string): Sesion | null {
  try {
    const parte = token.split(".")[1];
    const json = atob(parte.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(parte.length / 4) * 4, "="));
    const datos = JSON.parse(decodeURIComponent(escape(json)));
    const roles = (Array.isArray(datos.roles) ? datos.roles : [datos.roles ?? datos.role])
      .filter(Boolean)
      .map((r: string) => r.replace(/^ROLE_/, "")) as Rol[];
    return { token, usuario: datos.sub ?? "usuario", roles, expiraEn: (datos.exp ?? 0) * 1000 };
  } catch {
    return null;
  }
}

function leerAlmacen(): string | null {
  try { return sessionStorage.getItem(CLAVE); } catch { return null; }
}

export function sesionActual(): Sesion | null {
  const token = leerAlmacen();
  if (!token) return null;
  const s = decodificar(token);
  if (!s || s.expiraEn <= Date.now()) {
    cerrarSesion();
    return null;
  }
  return s;
}

export function guardarToken(token: string): Sesion | null {
  const s = decodificar(token);
  if (!s) return null;
  try { sessionStorage.setItem(CLAVE, token); } catch { /* sin almacenamiento: la sesión dura lo que la página */ }
  window.dispatchEvent(new Event("sesion-cambio"));
  return s;
}

export function cerrarSesion(motivo?: "expirada") {
  try { sessionStorage.removeItem(CLAVE); } catch { /* nada que borrar */ }
  window.dispatchEvent(new CustomEvent("sesion-cambio", { detail: motivo }));
}

export const esAdmin = (s: Sesion | null) => !!s?.roles.includes("ADMIN");

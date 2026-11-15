import { cerrarSesion, sesionActual } from "@/shared/auth/session";

/** Error con el formato ErrorResponse del dominio: { status, error, mensaje, detalles }. */
export class ApiError extends Error {
  constructor(public status: number, mensaje: string, public detalles: string[] = []) {
    super(mensaje);
  }
}

const MENSAJES: Record<number, string> = {
  400: "Revisa los datos: hay un campo inválido o vacío.",
  403: "Tu usuario no tiene permiso para esta acción.",
  404: "No se encontró lo que buscabas.",
  409: "La operación choca con datos existentes.",
  500: "El servidor tuvo un problema. Intenta de nuevo en un momento.",
};

export async function api<T>(ruta: string, opciones: RequestInit & { publico?: boolean } = {}): Promise<T> {
  const { publico, headers, ...resto } = opciones;
  const sesion = publico ? null : sesionActual();
  let respuesta: Response;
  try {
    respuesta = await fetch(ruta, {
      ...resto,
      headers: {
        ...(resto.body ? { "Content-Type": "application/json" } : {}),
        ...(sesion ? { Authorization: `Bearer ${sesion.token}` } : {}),
        ...headers,
      },
    });
  } catch {
    throw new ApiError(0, "No hay conexión con el servidor. Revisa que los servicios estén encendidos.");
  }

  if (respuesta.status === 401 && !publico) {
    cerrarSesion("expirada");
    throw new ApiError(401, "Tu sesión terminó. Inicia sesión de nuevo.");
  }
  if (!respuesta.ok) {
    let cuerpo: { mensaje?: string; message?: string; detalles?: string[] } = {};
    try { cuerpo = await respuesta.json(); } catch { /* respuesta sin cuerpo */ }
    throw new ApiError(
      respuesta.status,
      cuerpo.mensaje ?? cuerpo.message ?? MENSAJES[respuesta.status] ?? `Error ${respuesta.status}`,
      cuerpo.detalles ?? [],
    );
  }
  if (respuesta.status === 204) return undefined as T;
  const texto = await respuesta.text();
  return (texto ? JSON.parse(texto) : undefined) as T;
}

export const json = (cuerpo: unknown) => JSON.stringify(cuerpo);

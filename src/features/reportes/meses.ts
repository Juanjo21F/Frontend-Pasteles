import { isoDia } from "@/shared/format";
import type { Mes } from "./types";

const nombreMes = new Intl.DateTimeFormat("es-CO", { month: "long" });

export const mesActual = (): Mes => { const h = new Date(); return { anio: h.getFullYear(), mes: h.getMonth() + 1 }; };
export const mover = ({ anio, mes }: Mes, pasos: number): Mes => {
  const d = new Date(anio, mes - 1 + pasos, 1);
  return { anio: d.getFullYear(), mes: d.getMonth() + 1 };
};
export const igual = (a: Mes, b: Mes) => a.anio === b.anio && a.mes === b.mes;
export const nombre = ({ anio, mes }: Mes) => nombreMes.format(new Date(anio, mes - 1, 1));
export const titulo = (m: Mes) => { const n = nombre(m); return `${n[0].toUpperCase()}${n.slice(1)} ${m.anio}`; };
export const diasDelMes = ({ anio, mes }: Mes) => new Date(anio, mes, 0).getDate();

/** Rango para /api/facturas: del día 1 al último día, o hasta hoy si es el mes en curso. */
export function rangoDelMes(m: Mes): [string, string] {
  const fin = igual(m, mesActual()) ? new Date() : new Date(m.anio, m.mes, 0);
  return [isoDia(new Date(m.anio, m.mes - 1, 1)), isoDia(fin)];
}

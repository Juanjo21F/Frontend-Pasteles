import { useMemo } from "react";
import { pesos } from "@/shared/format";
import type { ReporteMensual } from "./types";

export type Medida = "ingresos" | "unidades";

const porcentaje = new Intl.NumberFormat("es-CO", { style: "percent", maximumFractionDigits: 1 });

/** Ranking de productos: barras horizontales de un solo color, valor en la punta. */
export function Ranking({ reporte, medida }: { reporte: ReporteMensual; medida: Medida }) {
  const filas = useMemo(() => {
    const valor = (p: ReporteMensual["productos"][number]) => (medida === "ingresos" ? p.ingresos : p.cantidadVendida);
    return [...reporte.productos].sort((a, b) => valor(b) - valor(a)).map(p => ({ ...p, valor: valor(p) }));
  }, [reporte, medida]);
  const maximo = Math.max(1, ...filas.map(f => f.valor));
  const total = medida === "ingresos" ? reporte.totalIngresos : reporte.totalUnidades;

  return (
    <ol className="divide-y divide-azucar">
      {filas.map((f, i) => (
        <li key={f.codigo} className="grid grid-cols-[1.75rem_minmax(0,1fr)_auto] sm:grid-cols-[1.75rem_minmax(9rem,13rem)_minmax(0,1fr)_7.5rem] items-center gap-x-3 gap-y-2 py-3">
          <span className="text-[13px] text-cacao-500 tabular-nums">{i + 1}</span>
          <div className="min-w-0">
            <p className="font-medium truncate" title={f.nombre}>{f.nombre}</p>
            <p className="text-[12.5px] text-cacao-500 tabular-nums">
              {f.codigo} · {medida === "ingresos" ? `${f.cantidadVendida} u.` : pesos(f.ingresos)}
            </p>
          </div>
          <div className="col-start-2 col-span-2 sm:col-span-1 sm:col-start-3 sm:row-start-1 min-w-0">
            <div className="h-4 rounded-r-[4px] bg-frambuesa transition-[width] duration-300 motion-reduce:transition-none"
              style={{ width: `${Math.max(1.5, (f.valor / maximo) * 100)}%` }} />
          </div>
          <div className="col-start-3 row-start-1 sm:col-start-4 text-right">
            <p className="font-semibold tabular-nums">{medida === "ingresos" ? pesos(f.valor) : `${f.valor} u.`}</p>
            <p className="text-[12.5px] text-cacao-500 tabular-nums">{porcentaje.format(total ? f.valor / total : 0)} del mes</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

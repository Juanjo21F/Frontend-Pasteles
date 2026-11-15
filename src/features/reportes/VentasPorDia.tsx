import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipProps } from "recharts";
import { pesos } from "@/shared/format";
import type { Factura } from "@/features/facturas/types";
import { diasDelMes, nombre } from "./meses";
import type { Mes } from "./types";

interface Dia { dia: number; total: number; facturas: number; barra: number | null }

const compacto = new Intl.NumberFormat("es-CO", { notation: "compact", maximumFractionDigits: 1 });
const SERIE = "#B8235A"; // frambuesa, validada contra la superficie (contraste ≥ 3:1)
const REJILLA = "#F3E6EC";
const TINTA_SUAVE = "#7A6470";

function Globo({ active, payload, mes }: TooltipProps<number, string> & { mes: Mes }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload as Dia;
  return (
    <div className="rounded-lg bg-cacao text-white px-3 py-2 text-[13px] shadow-lg">
      <p className="text-white/70">{d.dia} de {nombre(mes)}</p>
      <p className="font-semibold tabular-nums text-[15px]">{pesos(d.total)}</p>
      <p className="text-white/70">{d.facturas} {d.facturas === 1 ? "factura" : "facturas"}</p>
    </div>
  );
}

/** Columnas de ingresos por día del mes (sin facturas anuladas). */
export function VentasPorDia({ facturas, mes }: { facturas: Factura[]; mes: Mes }) {
  const dias = useMemo(() => {
    const base: Dia[] = Array.from({ length: diasDelMes(mes) }, (_, i) => ({ dia: i + 1, total: 0, facturas: 0, barra: null as number | null }));
    for (const f of facturas) {
      if (f.estado !== "EMITIDA") continue;
      const d = base[Number(f.fechaEmision.slice(8, 10)) - 1];
      if (d) { d.total += f.total; d.facturas += 1; d.barra = d.total; }
    }
    return base;
  }, [facturas, mes]);
  const conVentas = dias.filter(d => d.total > 0);

  return (
    <figure>
      <div className="h-[240px] -ml-2" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dias} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barCategoryGap={2}>
            <CartesianGrid vertical={false} stroke={REJILLA} />
            <XAxis dataKey="dia" tickLine={false} axisLine={{ stroke: "#E6D2DC" }} interval={0}
              tick={{ fill: TINTA_SUAVE, fontSize: 11 }} tickFormatter={(d: number) => (d === 1 || d % 5 === 0 ? String(d) : "")} />
            <YAxis tickLine={false} axisLine={false} width={56} tick={{ fill: TINTA_SUAVE, fontSize: 11 }}
              tickFormatter={(v: number) => (v === 0 ? "0" : `$${compacto.format(v)}`)} allowDecimals={false} />
            <Tooltip content={<Globo mes={mes} />} cursor={{ fill: REJILLA, opacity: 0.6 }} isAnimationActive={false} />
            <Bar dataKey="barra" fill={SERIE} radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      {/* Vista de tabla para lectores de pantalla */}
      <table className="sr-only">
        <caption>Ingresos por día de {nombre(mes)}</caption>
        <thead><tr><th>Día</th><th>Ingresos</th><th>Facturas</th></tr></thead>
        <tbody>{conVentas.map(d => <tr key={d.dia}><td>{d.dia}</td><td>{pesos(d.total)}</td><td>{d.facturas}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}

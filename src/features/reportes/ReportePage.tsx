import { useState } from "react";
import { ArrowDownRight, ArrowUpRight, BarChart3, ChevronLeft, ChevronRight, Download } from "lucide-react";
import { ApiError } from "@/shared/api/client";
import { pesos } from "@/shared/format";
import { Aviso } from "@/shared/ui/Aviso";
import { Boton } from "@/shared/ui/Boton";
import { Esqueleto } from "@/shared/ui/Cargando";
import { Encabezado } from "@/shared/ui/Encabezado";
import { Vacio } from "@/shared/ui/Vacio";
import { useFacturas } from "@/features/facturas/api";
import { useReporte } from "./api";
import { descargarCsv } from "./csv";
import { igual, mesActual, mover, nombre, rangoDelMes, titulo } from "./meses";
import { Ranking, type Medida } from "./Ranking";
import { VentasPorDia } from "./VentasPorDia";
import type { Mes } from "./types";

const porcentaje = new Intl.NumberFormat("es-CO", { style: "percent", maximumFractionDigits: 0 });

function Variacion({ actual, anterior, mes }: { actual: number; anterior?: number; mes: Mes }) {
  if (anterior === undefined) return null;
  const contra = `que en ${nombre(mover(mes, -1))}`;
  if (anterior === 0) return <p className="text-[13.5px] text-cacao-500">Sin ventas en {nombre(mover(mes, -1))} para comparar</p>;
  const cambio = (actual - anterior) / anterior;
  const sube = cambio >= 0;
  const Icono = sube ? ArrowUpRight : ArrowDownRight;
  return (
    <p className={`inline-flex items-center gap-1 text-[13.5px] font-medium ${sube ? "text-[#3F6328]" : "text-error"}`}>
      <Icono className="h-4 w-4" aria-hidden />
      {porcentaje.format(Math.abs(cambio))} {sube ? "más" : "menos"} {contra}
    </p>
  );
}

function Dato({ etiqueta, valor, nota }: { etiqueta: string; valor: string; nota?: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[13px] text-cacao-500">{etiqueta}</p>
      <p className="mt-1 text-[22px] font-semibold leading-tight truncate" title={valor}>{valor}</p>
      {nota && <p className="text-[13px] text-cacao-500 truncate">{nota}</p>}
    </div>
  );
}

export function ReportePage() {
  const hoy = mesActual();
  const [mes, setMes] = useState<Mes>(hoy);
  const [medida, setMedida] = useState<Medida>("ingresos");

  const { data: reporte, isLoading, error, isFetching } = useReporte(mes);
  const { data: previo } = useReporte(mover(mes, -1));
  const [desde, hasta] = rangoDelMes(mes);
  const { data: facturas } = useFacturas(desde, hasta);

  const emitidas = (facturas ?? []).filter(f => f.estado === "EMITIDA").length;
  const top = reporte?.productos[0];
  const vacio = reporte && reporte.productos.length === 0;

  return (
    <>
      <Encabezado titulo="Reporte mensual" descripcion="Qué se vendió en el mes, cuánto dejó y qué días se movió más. No cuenta facturas anuladas."
        acciones={reporte && !vacio && (
          <Boton variante="secundario" onClick={() => descargarCsv(reporte)}><Download className="h-4 w-4" aria-hidden />Descargar CSV</Boton>
        )} />

      <div className="flex items-center gap-1 mb-6" role="group" aria-label="Mes del reporte">
        <Boton variante="fantasma" className="px-2.5" onClick={() => setMes(m => mover(m, -1))} aria-label="Mes anterior">
          <ChevronLeft className="h-5 w-5" aria-hidden />
        </Boton>
        <h2 className="font-display text-[22px] font-semibold min-w-[11ch] text-center tabular-nums" aria-live="polite">{titulo(mes)}</h2>
        <Boton variante="fantasma" className="px-2.5" onClick={() => setMes(m => mover(m, 1))} disabled={igual(mes, hoy)} aria-label="Mes siguiente">
          <ChevronRight className="h-5 w-5" aria-hidden />
        </Boton>
        {!igual(mes, hoy) && <Boton variante="fantasma" className="ml-1 text-frambuesa" onClick={() => setMes(hoy)}>Volver a este mes</Boton>}
      </div>

      {error && <Aviso>{(error as ApiError).message}</Aviso>}
      {isLoading && (
        <div className="space-y-4"><Esqueleto className="h-36" /><Esqueleto className="h-72" /><Esqueleto className="h-64" /></div>
      )}

      {vacio && (
        <Vacio icono={BarChart3} titulo={`Sin ventas en ${nombre(mes)}`}>
          Cuando se emitan facturas este mes aparecerán aquí. Revisa un mes anterior con las flechas.
        </Vacio>
      )}

      {reporte && !vacio && (
        <div className={`space-y-6 transition-opacity ${isFetching ? "opacity-60" : ""}`}>
          <section className="rounded-2xl bg-white border border-azucar-600 p-6 grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)] lg:items-end">
            <div>
              <p className="text-[13.5px] text-cacao-500">Ingresos de {nombre(mes)}</p>
              <p className="font-display text-[44px] sm:text-[52px] font-bold leading-none mt-2 tracking-[-0.02em]">{pesos(reporte.totalIngresos)}</p>
              <div className="mt-3"><Variacion actual={reporte.totalIngresos} anterior={previo?.totalIngresos} mes={mes} /></div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 lg:border-l lg:border-azucar lg:pl-6">
              <Dato etiqueta="Unidades vendidas" valor={reporte.totalUnidades.toLocaleString("es-CO")} nota={`${reporte.productos.length} productos distintos`} />
              <Dato etiqueta="Facturas emitidas" valor={facturas ? String(emitidas) : "…"}
                nota={facturas && emitidas ? `${pesos(reporte.totalIngresos / emitidas)} en promedio` : undefined} />
              {top && <div className="col-span-2 sm:col-span-1"><Dato etiqueta="El más vendido" valor={top.nombre} nota={`${top.cantidadVendida} unidades`} /></div>}
            </div>
          </section>

          <section className="rounded-2xl bg-white border border-azucar-600 p-6">
            <h2 className="font-semibold text-[17px]">Ingresos por día</h2>
            <p className="text-[13.5px] text-cacao-500 mb-4">Pasa el cursor sobre una columna para ver el detalle del día.</p>
            {facturas ? <VentasPorDia facturas={facturas} mes={mes} /> : <Esqueleto className="h-[240px]" />}
          </section>

          <section className="rounded-2xl bg-white border border-azucar-600 p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
              <div>
                <h2 className="font-semibold text-[17px]">Productos del mes</h2>
                <p className="text-[13.5px] text-cacao-500">Ordenados por {medida === "ingresos" ? "lo que dejaron" : "unidades vendidas"}.</p>
              </div>
              <div className="flex gap-2" role="group" aria-label="Ordenar por">
                {(["ingresos", "unidades"] as Medida[]).map(m => (
                  <button key={m} onClick={() => setMedida(m)} aria-pressed={medida === m}
                    className={`chip ${medida === m ? "chip-on" : "chip-off"}`}>{m === "ingresos" ? "Ingresos" : "Unidades"}</button>
                ))}
              </div>
            </div>
            <Ranking reporte={reporte} medida={medida} />
            <div className="flex justify-between border-t border-cacao/15 pt-3 mt-1 text-[14.5px]">
              <span className="font-medium">Total</span>
              <span className="font-semibold tabular-nums">{reporte.totalUnidades} u. · {pesos(reporte.totalIngresos)}</span>
            </div>
          </section>
        </div>
      )}
    </>
  );
}

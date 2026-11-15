import { useMemo, useState } from "react";
import { Ban, Printer, ReceiptText } from "lucide-react";
import { ApiError } from "@/shared/api/client";
import { esAdmin } from "@/shared/auth/session";
import { useSesion } from "@/shared/auth/useSesion";
import { formatoFechaHora, isoDia, pesos } from "@/shared/format";
import { Aviso } from "@/shared/ui/Aviso";
import { Boton } from "@/shared/ui/Boton";
import { Buscador } from "@/shared/ui/Buscador";
import { Esqueleto } from "@/shared/ui/Cargando";
import { Confirmar } from "@/shared/ui/Confirmar";
import { Dialogo } from "@/shared/ui/Dialogo";
import { Encabezado } from "@/shared/ui/Encabezado";
import { useAvisar } from "@/shared/ui/Notificaciones";
import { Vacio } from "@/shared/ui/Vacio";
import { useClientes } from "@/features/clientes/api";
import { useAnularFactura, useFacturas } from "./api";
import { LineasTicket, PapelTicket } from "./Ticket";
import type { Factura } from "./types";

type Periodo = "hoy" | "7" | "mes" | "30";
const PERIODOS: { id: Periodo; texto: string }[] = [
  { id: "hoy", texto: "Hoy" }, { id: "7", texto: "Últimos 7 días" }, { id: "mes", texto: "Este mes" }, { id: "30", texto: "Últimos 30 días" },
];
function rango(p: Periodo): [string, string] {
  const hoy = new Date();
  const desde = new Date(hoy);
  if (p === "7") desde.setDate(hoy.getDate() - 6);
  if (p === "30") desde.setDate(hoy.getDate() - 29);
  if (p === "mes") desde.setDate(1);
  return [isoDia(desde), isoDia(hoy)];
}
type Estado = "todas" | "EMITIDA" | "ANULADA";

export function FacturasPage() {
  const admin = esAdmin(useSesion());
  const avisar = useAvisar();
  const [periodo, setPeriodo] = useState<Periodo>("30");
  const [estado, setEstado] = useState<Estado>("todas");
  const [texto, setTexto] = useState("");
  const [abierta, setAbierta] = useState<Factura | null>(null);
  const [porAnular, setPorAnular] = useState<Factura | null>(null);

  const [desde, hasta] = rango(periodo);
  const { data: facturas, isLoading, error } = useFacturas(desde, hasta);
  const { data: clientes } = useClientes("");
  const anular = useAnularFactura();

  const nombre = useMemo(() => new Map((clientes ?? []).map(c => [c.documento, c.nombre])), [clientes]);
  const visibles = useMemo(() => {
    const t = texto.trim().toLowerCase();
    return (facturas ?? [])
      .filter(f => estado === "todas" || f.estado === estado)
      .filter(f => !t || f.numero.toLowerCase().includes(t) || f.clienteDocumento.toLowerCase().includes(t)
        || (nombre.get(f.clienteDocumento) ?? "").toLowerCase().includes(t));
  }, [facturas, estado, texto, nombre]);
  const vendido = (facturas ?? []).filter(f => f.estado === "EMITIDA");
  const totalVendido = vendido.reduce((s, f) => s + f.total, 0);

  const confirmarAnulacion = async () => {
    if (!porAnular) return;
    try {
      const f = await anular.mutateAsync(porAnular.numero);
      avisar(`Factura ${f.numero} anulada; el stock volvió a la vitrina`);
      setPorAnular(null);
      setAbierta(f);
    } catch (e) {
      avisar((e as ApiError).message, "error");
    }
  };

  return (
    <>
      <Encabezado titulo="Facturas" descripcion="Consulta las ventas, reimprime el ticket o anula una factura." />

      <div className="flex flex-wrap items-end justify-between gap-6 mb-6">
        <div className="space-y-3 min-w-0 w-full lg:w-auto">
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" role="group" aria-label="Período">
            {PERIODOS.map(p => (
              <button key={p.id} onClick={() => setPeriodo(p.id)} aria-pressed={periodo === p.id}
                className={`chip ${periodo === p.id ? "chip-on" : "chip-off"}`}>{p.texto}</button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Buscador valor={texto} alCambiar={setTexto} etiqueta="Número, cliente o documento" />
            <select value={estado} onChange={e => setEstado(e.target.value as Estado)} aria-label="Estado"
              className="h-10 rounded-lg border border-azucar-600 bg-white px-3 text-[14.5px] hover:border-cacao-300">
              <option value="todas">Todas</option><option value="EMITIDA">Emitidas</option><option value="ANULADA">Anuladas</option>
            </select>
          </div>
        </div>
        {facturas && (
          <div className="lg:text-right">
            <p className="text-[13px] text-cacao-500">Vendido en el período, sin anuladas</p>
            <p className="font-display text-[30px] font-bold leading-tight tabular-nums">{pesos(totalVendido)}</p>
            <p className="text-[13px] text-cacao-500">{vendido.length} {vendido.length === 1 ? "factura" : "facturas"}</p>
          </div>
        )}
      </div>

      {error && <Aviso>{(error as ApiError).message}</Aviso>}
      {isLoading && <div className="space-y-2">{Array.from({ length: 5 }, (_, i) => <Esqueleto key={i} className="h-14" />)}</div>}
      {facturas && visibles.length === 0 && (
        <Vacio icono={ReceiptText} titulo={facturas.length ? "Ninguna factura coincide" : "Sin ventas en este período"}>
          {facturas.length ? "Quita la búsqueda o cambia el estado." : "Prueba un período más largo o registra una venta en Nueva venta."}
        </Vacio>
      )}

      {visibles.length > 0 && (
        <ul className="sm:hidden rounded-xl border border-azucar-600 bg-white divide-y divide-azucar">
          {visibles.map(f => {
            const anulada = f.estado === "ANULADA";
            return (
              <li key={f.numero}>
                <button onClick={() => setAbierta(f)} className="w-full text-left px-4 py-3.5 hover:bg-merengue grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5">
                  <span className="font-medium tabular-nums text-frambuesa">{f.numero}</span>
                  <span className={`justify-self-end font-semibold tabular-nums ${anulada ? "line-through text-cacao-300" : ""}`}>{pesos(f.total)}</span>
                  <span className="truncate">{nombre.get(f.clienteDocumento) ?? f.clienteDocumento}</span>
                  <span className={`justify-self-end inline-flex rounded-pill px-2.5 h-6 items-center text-[13px] font-medium
                    ${anulada ? "bg-error-50 text-error" : "bg-pistacho-50 text-[#3F6328]"}`}>{anulada ? "Anulada" : "Emitida"}</span>
                  <span className="col-span-2 text-[13px] text-cacao-500">{formatoFechaHora(f.fechaEmision)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {visibles.length > 0 && (
        <div className="hidden sm:block rounded-xl border border-azucar-600 bg-white overflow-x-auto">
          <table className="w-full text-[14.5px] min-w-[620px]">
            <thead className="bg-azucar/60 text-left text-[13px] text-cacao-500">
              <tr>
                <th scope="col" className="font-medium px-4 py-3">Número</th>
                <th scope="col" className="font-medium px-4 py-3">Fecha</th>
                <th scope="col" className="font-medium px-4 py-3">Cliente</th>
                <th scope="col" className="font-medium px-4 py-3 text-right">Productos</th>
                <th scope="col" className="font-medium px-4 py-3 text-right">Total</th>
                <th scope="col" className="font-medium px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-azucar">
              {visibles.map(f => {
                const anulada = f.estado === "ANULADA";
                return (
                  <tr key={f.numero} className="hover:bg-merengue cursor-pointer" onClick={() => setAbierta(f)}>
                    <td className="px-4 py-3">
                      <button className="font-medium tabular-nums text-frambuesa hover:underline whitespace-nowrap" onClick={() => setAbierta(f)}>{f.numero}</button>
                    </td>
                    <td className="px-4 py-3 text-cacao-700 whitespace-nowrap">{formatoFechaHora(f.fechaEmision)}</td>
                    <td className="px-4 py-3">
                      <span className="block">{nombre.get(f.clienteDocumento) ?? "Cliente"}</span>
                      <span className="block text-[12.5px] text-cacao-500 tabular-nums">{f.clienteDocumento}</span>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-cacao-700">{f.lineas.reduce((s, l) => s + l.cantidad, 0)}</td>
                    <td className={`px-4 py-3 text-right tabular-nums font-semibold ${anulada ? "line-through text-cacao-300" : ""}`}>{pesos(f.total)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-pill px-2.5 h-6 items-center text-[13px] font-medium
                        ${anulada ? "bg-error-50 text-error" : "bg-pistacho-50 text-[#3F6328]"}`}>{anulada ? "Anulada" : "Emitida"}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Dialogo abierto={!!abierta} alCambiar={a => !a && setAbierta(null)} titulo={`Factura ${abierta?.numero ?? ""}`} ancho="max-w-[420px]">
        {abierta && (
          <>
            <PapelTicket numero={abierta.numero} fecha={abierta.fechaEmision} anulada={abierta.estado === "ANULADA"} className="bg-merengue p-3 -mx-1 rounded-xl">
              <LineasTicket lineas={abierta.lineas} total={abierta.total}
                cliente={{ nombre: nombre.get(abierta.clienteDocumento), documento: abierta.clienteDocumento }} />
            </PapelTicket>
            <div className="no-imprimir mt-5 flex justify-end gap-2">
              {admin && abierta.estado === "EMITIDA" && (
                <Boton variante="peligro" onClick={() => setPorAnular(abierta)}><Ban className="h-4 w-4" aria-hidden />Anular</Boton>
              )}
              <Boton variante="secundario" onClick={() => window.print()}><Printer className="h-4 w-4" aria-hidden />Imprimir</Boton>
            </div>
          </>
        )}
      </Dialogo>

      <Confirmar abierto={!!porAnular} alCambiar={a => !a && setPorAnular(null)} titulo={`¿Anular la factura ${porAnular?.numero ?? ""}?`}
        accion="Anular factura" alConfirmar={confirmarAnulacion} cargando={anular.isPending}>
        <p>Las unidades vuelven al stock y la venta deja de contar en el reporte. No se puede deshacer.</p>
      </Confirmar>
    </>
  );
}

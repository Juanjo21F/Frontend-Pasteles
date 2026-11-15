import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { Minus, Plus, Printer, RotateCcw, X } from "lucide-react";
import { ApiError } from "@/shared/api/client";
import { pesos } from "@/shared/format";
import { Aviso } from "@/shared/ui/Aviso";
import { Boton } from "@/shared/ui/Boton";
import { Buscador } from "@/shared/ui/Buscador";
import { Esqueleto } from "@/shared/ui/Cargando";
import { Encabezado } from "@/shared/ui/Encabezado";
import { useAvisar } from "@/shared/ui/Notificaciones";
import { useProductos } from "@/features/productos/api";
import type { Producto } from "@/features/productos/types";
import { useCliente } from "@/features/clientes/api";
import type { Cliente } from "@/features/clientes/types";
import { useEmitirFactura } from "@/features/facturas/api";
import { LineasTicket, PapelTicket, Separador } from "@/features/facturas/Ticket";
import type { Factura } from "@/features/facturas/types";
import { SelectorCliente } from "./SelectorCliente";

type Linea = { producto: Producto; cantidad: number };
const sinTildes = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function VentaPage() {
  const [params, setParams] = useSearchParams();
  const { data: productos, isLoading } = useProductos();
  const precargado = useCliente(params.get("cliente"));
  const emitir = useEmitirFactura();
  const avisar = useAvisar();

  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [lineas, setLineas] = useState<Linea[]>([]);
  const [texto, setTexto] = useState("");
  const [categoria, setCategoria] = useState<string | null>(null);
  const [emitida, setEmitida] = useState<Factura | null>(null);

  useEffect(() => { if (precargado.data) setCliente(precargado.data); }, [precargado.data]);

  // Volver a "Nueva venta" desde el menú, con una factura ya emitida, empieza una venta limpia.
  const { key: visita } = useLocation();
  useEffect(() => {
    setEmitida(actual => { if (actual) { setLineas([]); setCliente(null); emitir.reset(); } return null; });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visita]);

  const activos = useMemo(() => (productos ?? []).filter(p => p.activo), [productos]);
  const categorias = useMemo(() => [...new Set(activos.map(p => p.categoria))].sort(), [activos]);
  const visibles = useMemo(() => {
    const t = sinTildes(texto.trim());
    return activos
      .filter(p => !categoria || p.categoria === categoria)
      .filter(p => !t || sinTildes(p.nombre).includes(t) || sinTildes(p.codigo).includes(t))
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [activos, texto, categoria]);

  const enCarrito = (codigo: string) => lineas.find(l => l.producto.codigo === codigo)?.cantidad ?? 0;
  const total = lineas.reduce((s, l) => s + l.producto.precio * l.cantidad, 0);
  const unidades = lineas.reduce((s, l) => s + l.cantidad, 0);

  const cambiar = (p: Producto, delta: number) => {
    emitir.reset();
    setLineas(ls => {
      const actual = ls.find(l => l.producto.codigo === p.codigo);
      const nueva = Math.min(p.stock, (actual?.cantidad ?? 0) + delta);
      if (nueva <= 0) return ls.filter(l => l.producto.codigo !== p.codigo);
      return actual ? ls.map(l => (l === actual ? { ...l, cantidad: nueva } : l)) : [...ls, { producto: p, cantidad: nueva }];
    });
  };

  const emitirFactura = async () => {
    if (!cliente) return;
    try {
      const f = await emitir.mutateAsync({
        clienteDocumento: cliente.documento,
        lineas: lineas.map(l => ({ codigoProducto: l.producto.codigo, cantidad: l.cantidad })),
      });
      setEmitida(f);
      avisar(`Factura ${f.numero} emitida`);
    } catch { /* el error se muestra en el ticket */ }
  };

  const nuevaVenta = () => {
    setEmitida(null); setLineas([]); setCliente(null); emitir.reset();
    if (params.has("cliente")) setParams({}, { replace: true });
  };

  const error = emitir.error as ApiError | null;

  return (
    <>
      <Encabezado titulo="Nueva venta" descripcion="Toca un producto para agregarlo al ticket. Cada toque suma una unidad." />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] items-start">
        {/* Catálogo */}
        <section aria-label="Catálogo" className={`min-w-0 no-imprimir ${emitida ? "opacity-50 pointer-events-none" : ""}`}>
          <div className="flex flex-col gap-3 mb-5">
            <Buscador valor={texto} alCambiar={setTexto} etiqueta="Buscar producto" />
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" role="group" aria-label="Categorías">
              <button onClick={() => setCategoria(null)} aria-pressed={!categoria} className={`chip ${!categoria ? "chip-on" : "chip-off"}`}>Todas</button>
              {categorias.map(c => (
                <button key={c} onClick={() => setCategoria(a => (a === c ? null : c))} aria-pressed={categoria === c}
                  className={`chip ${categoria === c ? "chip-on" : "chip-off"}`}>{c}</button>
              ))}
            </div>
          </div>
          {isLoading
            ? <div className="grid gap-3 grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(176px,1fr))]">{Array.from({ length: 9 }, (_, i) => <Esqueleto key={i} className="h-[104px]" />)}</div>
            : (
              <ul className="grid gap-3 grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(176px,1fr))]">
                {visibles.map(p => {
                  const n = enCarrito(p.codigo);
                  const agotado = p.stock <= 0;
                  const lleno = n >= p.stock;
                  return (
                    <li key={p.codigo}>
                      <button onClick={() => cambiar(p, 1)} disabled={agotado || lleno}
                        aria-label={`Agregar ${p.nombre}, ${pesos(p.precio)}${n ? `, llevas ${n}` : ""}`}
                        className={`relative w-full h-full text-left rounded-xl border bg-white p-3.5 transition-colors
                          ${n ? "border-frambuesa ring-1 ring-frambuesa" : "border-azucar-600 hover:border-cacao-300"}
                          disabled:cursor-not-allowed ${agotado ? "opacity-55" : ""}`}>
                        {n > 0 && (
                          <span className="absolute -top-2 -right-2 grid place-items-center min-w-7 h-7 px-1.5 rounded-full bg-frambuesa text-white text-[13px] font-semibold tabular-nums">{n}</span>
                        )}
                        <span className="block text-[15px] font-semibold leading-snug pr-3">{p.nombre}</span>
                        <span className="mt-3 flex items-baseline justify-between gap-2">
                          <span className="font-display text-[18px] font-bold tabular-nums">{pesos(p.precio)}</span>
                          <span className={`text-[12.5px] ${agotado ? "text-error font-medium" : p.stock < 5 ? "text-caramelo-700 font-medium" : "text-cacao-500"}`}>
                            {agotado ? "Agotado" : lleno ? "Sin más stock" : `Quedan ${p.stock - n}`}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
        </section>

        {/* Ticket */}
        <aside id="ticket" aria-label="Ticket" className="lg:sticky lg:top-8 min-w-0 scroll-mt-4">
          {emitida ? (
            <>
              <PapelTicket numero={emitida.numero} fecha={emitida.fechaEmision}>
                <LineasTicket lineas={emitida.lineas} total={emitida.total} cliente={{ nombre: cliente?.nombre, documento: emitida.clienteDocumento }} />
              </PapelTicket>
              <div className="no-imprimir mt-5 grid grid-cols-2 gap-2">
                <Boton variante="secundario" onClick={() => window.print()}><Printer className="h-4 w-4" aria-hidden />Imprimir</Boton>
                <Boton onClick={nuevaVenta}><RotateCcw className="h-4 w-4" aria-hidden />Nueva venta</Boton>
              </div>
            </>
          ) : (
            <PapelTicket>
              {cliente ? (
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p><span className="text-cacao-500">Cliente </span>{cliente.nombre}</p>
                    <p className="text-cacao-500 text-[12.5px]">Doc. {cliente.documento}</p>
                  </div>
                  <button onClick={() => setCliente(null)} className="font-sans text-[13px] text-frambuesa hover:underline shrink-0">Cambiar</button>
                </div>
              ) : <SelectorCliente alElegir={setCliente} />}
              <Separador />

              {lineas.length === 0
                ? <p className="text-cacao-500 text-center py-4">Agrega productos desde el catálogo.</p>
                : (
                  <ul className="space-y-3">
                    {lineas.map(({ producto: p, cantidad }) => (
                      <li key={p.codigo} className="animate-[imprimir_260ms_ease-out]">
                        <div className="flex justify-between gap-2">
                          <span>{p.nombre}</span>
                          <button onClick={() => cambiar(p, -cantidad)} aria-label={`Quitar ${p.nombre}`}
                            className="grid place-items-center h-6 w-6 -mr-1 rounded text-cacao-300 hover:text-error hover:bg-error-50 shrink-0">
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="mt-1 flex items-center justify-between">
                          <div className="flex items-center gap-1 font-sans">
                            <button onClick={() => cambiar(p, -1)} aria-label={`Una ${p.nombre} menos`}
                              className="grid place-items-center h-7 w-7 rounded-md border border-azucar-600 hover:border-cacao-300"><Minus className="h-3.5 w-3.5" /></button>
                            <span className="w-8 text-center font-ticket tabular-nums" aria-live="polite">{cantidad}</span>
                            <button onClick={() => cambiar(p, 1)} disabled={cantidad >= p.stock} aria-label={`Una ${p.nombre} más`}
                              className="grid place-items-center h-7 w-7 rounded-md border border-azucar-600 hover:border-cacao-300 disabled:opacity-40"><Plus className="h-3.5 w-3.5" /></button>
                            <span className="ml-1.5 text-cacao-500 text-[13px] font-ticket">x {pesos(p.precio)}</span>
                          </div>
                          <span className="tabular-nums">{pesos(p.precio * cantidad)}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

              <Separador />
              <p className="flex justify-between text-cacao-500 text-[13px]"><span>Unidades</span><span>{unidades}</span></p>
              <p className="flex justify-between items-baseline font-bold text-[20px] mt-1"><span>Total</span><span>{pesos(total)}</span></p>

              {error && (
                <div className="mt-4 font-sans">
                  <Aviso detalles={error.detalles}>{error.status === 409 && error.detalles.length ? "No alcanza el stock para esta venta" : error.message}</Aviso>
                </div>
              )}
              <div className="mt-5 font-sans">
                <Boton className="w-full h-11 text-[15px]" disabled={!cliente || !lineas.length} cargando={emitir.isPending} onClick={emitirFactura}>
                  Emitir factura
                </Boton>
                {(!cliente || !lineas.length) && (
                  <p className="mt-2 text-center text-[12.5px] text-cacao-500">
                    {!cliente ? "Elige el cliente para poder emitir." : "Agrega al menos un producto."}
                  </p>
                )}
              </div>
            </PapelTicket>
          )}
        </aside>
      </div>

      {/* En celular el ticket queda abajo: esta barra muestra el total y lleva hasta él. */}
      {!emitida && lineas.length > 0 && (
        <a href="#ticket" className="no-imprimir lg:hidden fixed bottom-4 left-4 right-4 z-30 flex items-center justify-between rounded-xl bg-cacao text-white px-4 h-14 shadow-lg">
          <span className="text-[14.5px]">{unidades} {unidades === 1 ? "producto" : "productos"}</span>
          <span className="font-display text-[18px] font-bold tabular-nums">Ver ticket: {pesos(total)}</span>
        </a>
      )}
    </>
  );
}

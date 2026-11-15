import { useMemo, useState } from "react";
import { Cake, Pencil, Plus, PowerOff, RotateCw } from "lucide-react";
import { ApiError } from "@/shared/api/client";
import { esAdmin } from "@/shared/auth/session";
import { useSesion } from "@/shared/auth/useSesion";
import { pesos } from "@/shared/format";
import { Aviso } from "@/shared/ui/Aviso";
import { Boton } from "@/shared/ui/Boton";
import { Buscador } from "@/shared/ui/Buscador";
import { Esqueleto } from "@/shared/ui/Cargando";
import { Confirmar } from "@/shared/ui/Confirmar";
import { Dialogo } from "@/shared/ui/Dialogo";
import { Encabezado } from "@/shared/ui/Encabezado";
import { useAvisar } from "@/shared/ui/Notificaciones";
import { Vacio } from "@/shared/ui/Vacio";
import { useDesactivarProducto, useProductos } from "./api";
import { FormularioProducto } from "./FormularioProducto";
import { Stock } from "./Stock";
import { nivelStock, type Producto } from "./types";

type FiltroStock = "todos" | "bajo" | "agotado";
const sinTildes = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function VitrinaPage() {
  const admin = esAdmin(useSesion());
  const { data: productos, isLoading, error, refetch } = useProductos();
  const desactivar = useDesactivarProducto();
  const avisar = useAvisar();

  const [texto, setTexto] = useState("");
  const [categoria, setCategoria] = useState<string | null>(null);
  const [filtroStock, setFiltroStock] = useState<FiltroStock>("todos");
  const [verInactivos, setVerInactivos] = useState(false);
  const [editando, setEditando] = useState<Producto | "nuevo" | null>(null);
  const [porDesactivar, setPorDesactivar] = useState<Producto | null>(null);

  const activos = useMemo(() => (productos ?? []).filter(p => p.activo), [productos]);
  const categorias = useMemo(() => [...new Set((productos ?? []).map(p => p.categoria))].sort(), [productos]);
  const conteo = useMemo(() => ({
    bajo: activos.filter(p => nivelStock(p.stock) === "bajo").length,
    agotado: activos.filter(p => nivelStock(p.stock) === "agotado").length,
    inactivos: (productos ?? []).length - activos.length,
  }), [activos, productos]);

  const visibles = useMemo(() => {
    const t = sinTildes(texto.trim());
    return (productos ?? [])
      .filter(p => verInactivos || p.activo)
      .filter(p => !categoria || p.categoria === categoria)
      .filter(p => filtroStock === "todos" || (p.activo && nivelStock(p.stock) === filtroStock))
      .filter(p => !t || sinTildes(p.nombre).includes(t) || sinTildes(p.codigo).includes(t))
      .sort((a, b) => Number(b.activo) - Number(a.activo) || a.categoria.localeCompare(b.categoria) || a.nombre.localeCompare(b.nombre));
  }, [productos, texto, categoria, filtroStock, verInactivos]);

  const confirmarDesactivar = async () => {
    if (!porDesactivar) return;
    try {
      await desactivar.mutateAsync(porDesactivar.codigo);
      avisar(`${porDesactivar.nombre} ya no aparece para la venta`);
      setPorDesactivar(null);
    } catch (e) {
      avisar((e as ApiError).message, "error");
    }
  };

  const alternarStock = (f: FiltroStock) => setFiltroStock(actual => (actual === f ? "todos" : f));

  return (
    <>
      <Encabezado
        titulo="Vitrina"
        descripcion={productos ? `${activos.length} productos a la venta en ${categorias.length} categorías.` : undefined}
        acciones={admin && <Boton onClick={() => setEditando("nuevo")}><Plus className="h-4 w-4" aria-hidden />Nuevo producto</Boton>}
      />

      <div className="flex flex-col gap-3 mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <Buscador valor={texto} alCambiar={setTexto} etiqueta="Buscar por nombre o código" />
          <div className="flex gap-2">
            <button onClick={() => alternarStock("bajo")} aria-pressed={filtroStock === "bajo"}
              className={`chip ${filtroStock === "bajo" ? "chip-on" : "chip-off"}`}>
              <span className="h-2 w-2 rounded-full bg-caramelo" aria-hidden />Stock bajo
              <span className="tabular-nums opacity-70">{conteo.bajo}</span>
            </button>
            <button onClick={() => alternarStock("agotado")} aria-pressed={filtroStock === "agotado"}
              className={`chip ${filtroStock === "agotado" ? "chip-on" : "chip-off"}`}>
              <span className="h-2 w-2 rounded-full bg-error" aria-hidden />Agotados
              <span className="tabular-nums opacity-70">{conteo.agotado}</span>
            </button>
          </div>
          {conteo.inactivos > 0 && (
            <label className="flex items-center gap-2 text-[14px] text-cacao-700 cursor-pointer select-none">
              <input type="checkbox" checked={verInactivos} onChange={e => setVerInactivos(e.target.checked)}
                className="h-4 w-4 accent-frambuesa" />
              Mostrar inactivos ({conteo.inactivos})
            </label>
          )}
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" role="group" aria-label="Categorías">
          <button onClick={() => setCategoria(null)} aria-pressed={!categoria} className={`chip ${!categoria ? "chip-on" : "chip-off"}`}>Todas</button>
          {categorias.map(c => (
            <button key={c} onClick={() => setCategoria(actual => (actual === c ? null : c))} aria-pressed={categoria === c}
              className={`chip ${categoria === c ? "chip-on" : "chip-off"}`}>{c}</button>
          ))}
        </div>
      </div>

      {error && (
        <div className="space-y-3">
          <Aviso>{(error as ApiError).message}</Aviso>
          <Boton variante="secundario" onClick={() => refetch()}><RotateCw className="h-4 w-4" aria-hidden />Reintentar</Boton>
        </div>
      )}

      {isLoading && (
        <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(240px,1fr))]">
          {Array.from({ length: 8 }, (_, i) => <Esqueleto key={i} className="h-[168px]" />)}
        </div>
      )}

      {productos && visibles.length === 0 && (
        productos.length === 0
          ? <Vacio icono={Cake} titulo="La vitrina está vacía">{admin ? "Agrega el primer producto con el botón Nuevo producto." : "Un administrador debe agregar los productos."}</Vacio>
          : <Vacio icono={Cake} titulo="Ningún producto coincide">Prueba con otro nombre o quita los filtros.</Vacio>
      )}

      {visibles.length > 0 && (
        <ul className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(240px,1fr))]">
          {visibles.map(p => (
            <li key={p.codigo}
              className={`group flex flex-col rounded-xl border bg-white p-4 pb-3.5 transition-colors
                ${p.activo ? "border-azucar-600 hover:border-cacao-300" : "border-dashed border-azucar-600 bg-white/50"}`}>
              <div className="flex items-start justify-between gap-2">
                <p className="text-[13px] text-cacao-500">{p.categoria}</p>
                <p className="text-[12px] text-cacao-300 tabular-nums">{p.codigo}</p>
              </div>
              <h2 className={`mt-1 text-[18px] leading-snug font-semibold ${p.activo ? "" : "text-cacao-500"}`}>{p.nombre}</h2>
              <div className="mt-auto pt-5 flex items-end justify-between gap-2">
                <p className={`font-display text-[24px] font-bold leading-none tabular-nums ${p.activo ? "" : "text-cacao-300"}`}>{pesos(p.precio)}</p>
                {p.activo ? <Stock stock={p.stock} /> : <span className="text-[13px] font-medium text-cacao-500">Inactivo</span>}
              </div>
              {admin && p.activo && (
                <div className="mt-3 pt-3 border-t border-azucar flex gap-1 -mx-1.5">
                  <button onClick={() => setEditando(p)}
                    className="inline-flex items-center gap-1.5 h-8 px-2 rounded-md text-[13.5px] text-cacao-700 hover:bg-azucar">
                    <Pencil className="h-3.5 w-3.5" aria-hidden />Editar
                  </button>
                  <button onClick={() => setPorDesactivar(p)}
                    className="inline-flex items-center gap-1.5 h-8 px-2 rounded-md text-[13.5px] text-cacao-700 hover:bg-error-50 hover:text-error">
                    <PowerOff className="h-3.5 w-3.5" aria-hidden />Desactivar
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <Dialogo abierto={!!editando} alCambiar={a => !a && setEditando(null)}
        titulo={editando === "nuevo" ? "Nuevo producto" : "Editar producto"}
        descripcion={editando === "nuevo" ? "Aparecerá en la vitrina y en Nueva venta." : undefined}>
        {editando && (
          <FormularioProducto producto={editando === "nuevo" ? undefined : editando} categorias={categorias}
            alTerminar={() => setEditando(null)} />
        )}
      </Dialogo>

      <Confirmar abierto={!!porDesactivar} alCambiar={a => !a && setPorDesactivar(null)}
        titulo={`¿Desactivar ${porDesactivar?.nombre ?? ""}?`} accion="Desactivar" alConfirmar={confirmarDesactivar} cargando={desactivar.isPending}>
        <p>Dejará de aparecer para la venta. Las facturas en las que ya está no cambian.</p>
      </Confirmar>
    </>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Plus, ShoppingBag, Users } from "lucide-react";
import { ApiError } from "@/shared/api/client";
import { useDebounce } from "@/shared/useDebounce";
import { Aviso } from "@/shared/ui/Aviso";
import { Boton } from "@/shared/ui/Boton";
import { Buscador } from "@/shared/ui/Buscador";
import { Esqueleto } from "@/shared/ui/Cargando";
import { Dialogo } from "@/shared/ui/Dialogo";
import { Encabezado } from "@/shared/ui/Encabezado";
import { Vacio } from "@/shared/ui/Vacio";
import { useClientes } from "./api";
import { FormularioCliente } from "./FormularioCliente";
import type { Cliente } from "./types";

export function ClientesPage() {
  const [texto, setTexto] = useState("");
  const q = useDebounce(texto.trim());
  const { data: clientes, isLoading, isFetching, error } = useClientes(q);
  const [editando, setEditando] = useState<Cliente | "nuevo" | null>(null);

  return (
    <>
      <Encabezado titulo="Clientes" descripcion="Busca por nombre o documento. Desde aquí puedes empezar una venta para el cliente."
        acciones={<Boton onClick={() => setEditando("nuevo")}><Plus className="h-4 w-4" aria-hidden />Registrar cliente</Boton>} />

      <div className="mb-5 flex items-center gap-3">
        <Buscador valor={texto} alCambiar={setTexto} etiqueta="Buscar por nombre o documento" />
        {isFetching && !isLoading && <span className="text-[13px] text-cacao-500">Buscando…</span>}
      </div>

      {error && <Aviso>{(error as ApiError).message}</Aviso>}
      {isLoading && <div className="space-y-2">{Array.from({ length: 5 }, (_, i) => <Esqueleto key={i} className="h-14" />)}</div>}

      {clientes && clientes.length === 0 && (
        q ? <Vacio icono={Users} titulo={`Nadie coincide con «${q}»`}>Revisa el documento o regístralo como cliente nuevo.</Vacio>
          : <Vacio icono={Users} titulo="Aún no hay clientes">Registra el primero con el botón Registrar cliente.</Vacio>
      )}

      {clientes && clientes.length > 0 && (
        <div className="rounded-xl border border-azucar-600 bg-white overflow-hidden">
          <table className="w-full text-[14.5px]">
            <thead className="bg-azucar/60 text-left text-[13px] text-cacao-500">
              <tr>
                <th scope="col" className="font-medium px-4 py-3">Nombre</th>
                <th scope="col" className="font-medium px-4 py-3">Documento</th>
                <th scope="col" className="font-medium px-4 py-3 hidden md:table-cell">Teléfono</th>
                <th scope="col" className="font-medium px-4 py-3 hidden lg:table-cell">Correo</th>
                <th scope="col" className="px-4 py-3"><span className="sr-only">Acciones</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-azucar">
              {clientes.map(c => (
                <tr key={c.documento} className="hover:bg-merengue">
                  <td className="px-4 py-3 font-medium">{c.nombre}</td>
                  <td className="px-4 py-3 tabular-nums text-cacao-700">{c.documento}</td>
                  <td className="px-4 py-3 tabular-nums text-cacao-700 hidden md:table-cell">{c.telefono ?? <span className="text-cacao-300">Sin teléfono</span>}</td>
                  <td className="px-4 py-3 text-cacao-700 hidden lg:table-cell">{c.correo ?? <span className="text-cacao-300">Sin correo</span>}</td>
                  <td className="px-2 py-2">
                    <div className="flex justify-end gap-1">
                      <Link to={`/venta?cliente=${encodeURIComponent(c.documento)}`}
                        className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-[13.5px] font-medium text-frambuesa hover:bg-frambuesa-50">
                        <ShoppingBag className="h-3.5 w-3.5" aria-hidden /><span className="hidden sm:inline">Vender</span>
                      </Link>
                      <button onClick={() => setEditando(c)} aria-label={`Editar a ${c.nombre}`}
                        className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-[13.5px] text-cacao-700 hover:bg-azucar">
                        <Pencil className="h-3.5 w-3.5" aria-hidden /><span className="hidden sm:inline">Editar</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialogo abierto={!!editando} alCambiar={a => !a && setEditando(null)}
        titulo={editando === "nuevo" ? "Registrar cliente" : "Editar cliente"}>
        {editando && <FormularioCliente cliente={editando === "nuevo" ? undefined : editando} alTerminar={() => setEditando(null)} />}
      </Dialogo>
    </>
  );
}

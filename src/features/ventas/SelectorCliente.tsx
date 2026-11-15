import { useState } from "react";
import { Search, UserPlus } from "lucide-react";
import { useDebounce } from "@/shared/useDebounce";
import { Dialogo } from "@/shared/ui/Dialogo";
import { useClientes } from "@/features/clientes/api";
import { FormularioCliente } from "@/features/clientes/FormularioCliente";
import type { Cliente } from "@/features/clientes/types";

/** Busca un cliente por nombre o documento, o lo registra sin salir de la venta. */
export function SelectorCliente({ alElegir }: { alElegir: (c: Cliente) => void }) {
  const [texto, setTexto] = useState("");
  const q = useDebounce(texto.trim(), 250);
  const { data } = useClientes(q);
  const [registrando, setRegistrando] = useState(false);
  const resultados = (data ?? []).slice(0, 5);

  return (
    <div className="font-sans">
      <label htmlFor="buscar-cliente" className="block text-[13px] text-cacao-500 mb-1">Cliente</label>
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-cacao-500" aria-hidden />
        <input id="buscar-cliente" value={texto} onChange={e => setTexto(e.target.value)} placeholder="Nombre o documento"
          className="w-full h-10 rounded-lg border border-azucar-600 pl-8 pr-3 text-[14.5px] placeholder:text-cacao-300 focus:border-frambuesa" />
      </div>
      <ul className="mt-2 space-y-1" aria-label="Clientes encontrados">
        {resultados.map(c => (
          <li key={c.documento}>
            <button onClick={() => alElegir(c)}
              className="w-full text-left rounded-lg px-3 py-2 hover:bg-azucar focus-visible:bg-azucar">
              <span className="block text-[14.5px] font-medium">{c.nombre}</span>
              <span className="block text-[12.5px] text-cacao-500 tabular-nums">Doc. {c.documento}</span>
            </button>
          </li>
        ))}
        {q && data && data.length === 0 && <li className="px-3 py-2 text-[13.5px] text-cacao-500">Nadie coincide con «{q}».</li>}
      </ul>
      <button onClick={() => setRegistrando(true)}
        className="mt-1 inline-flex items-center gap-2 h-9 px-3 rounded-lg text-[14px] font-medium text-frambuesa hover:bg-frambuesa-50">
        <UserPlus className="h-4 w-4" aria-hidden />Registrar cliente nuevo
      </button>
      <Dialogo abierto={registrando} alCambiar={setRegistrando} titulo="Registrar cliente"
        descripcion="Queda guardado y se usa en esta venta.">
        {registrando && <FormularioCliente alTerminar={c => { setRegistrando(false); if (c) alElegir(c); }} />}
      </Dialogo>
    </div>
  );
}

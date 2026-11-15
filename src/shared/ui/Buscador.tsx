import { Search, X } from "lucide-react";

export function Buscador({ valor, alCambiar, etiqueta }: { valor: string; alCambiar: (v: string) => void; etiqueta: string }) {
  return (
    <div className="relative w-full sm:w-[320px]">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-cacao-500 pointer-events-none" aria-hidden />
      <input type="search" value={valor} onChange={e => alCambiar(e.target.value)} placeholder={etiqueta} aria-label={etiqueta}
        className="w-full h-10 rounded-lg border border-azucar-600 bg-white pl-10 pr-9 text-[15px] placeholder:text-cacao-300 hover:border-cacao-300 focus:border-frambuesa [&::-webkit-search-cancel-button]:hidden" />
      {valor && (
        <button onClick={() => alCambiar("")} aria-label="Borrar búsqueda"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 grid place-items-center h-7 w-7 rounded-md text-cacao-500 hover:bg-azucar">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

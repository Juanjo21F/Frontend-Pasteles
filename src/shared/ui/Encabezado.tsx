import type { ReactNode } from "react";

export function Encabezado({ titulo, descripcion, acciones }: { titulo: string; descripcion?: string; acciones?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 mb-8">
      <div>
        <h1 className="text-[32px] leading-tight font-bold tracking-[-0.01em]">{titulo}</h1>
        {descripcion && <p className="mt-1.5 text-cacao-500 max-w-[60ch]">{descripcion}</p>}
      </div>
      {acciones && <div className="flex gap-2">{acciones}</div>}
    </header>
  );
}

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function Vacio({ icono: Icono, titulo, children }: { icono: LucideIcon; titulo: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center text-center py-16 px-6 border border-dashed border-azucar-600 rounded-2xl bg-white/60">
      <span className="grid place-items-center h-12 w-12 rounded-full bg-azucar text-frambuesa mb-4"><Icono className="h-6 w-6" aria-hidden /></span>
      <h2 className="text-lg font-semibold">{titulo}</h2>
      {children && <div className="mt-1.5 text-cacao-500 max-w-[46ch]">{children}</div>}
    </div>
  );
}

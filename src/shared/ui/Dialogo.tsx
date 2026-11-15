import * as D from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";

interface Props {
  abierto: boolean;
  alCambiar: (abierto: boolean) => void;
  titulo: string;
  descripcion?: string;
  children: ReactNode;
  ancho?: string;
}

export function Dialogo({ abierto, alCambiar, titulo, descripcion, children, ancho = "max-w-[520px]" }: Props) {
  return (
    <D.Root open={abierto} onOpenChange={alCambiar}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 bg-cacao/40 data-[state=open]:animate-[aparecer_150ms_ease-out]" />
        <D.Content
          className={`fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-32px)] ${ancho} max-h-[90vh] overflow-y-auto
            rounded-2xl bg-white p-6 sm:p-7 shadow-[0_24px_60px_-20px_rgba(46,31,39,0.45)] data-[state=open]:animate-[entrar_180ms_ease-out]`}>
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <D.Title className="font-display text-[22px] font-bold">{titulo}</D.Title>
              {descripcion
                ? <D.Description className="mt-1 text-cacao-500 text-[14.5px]">{descripcion}</D.Description>
                : <D.Description className="sr-only">{titulo}</D.Description>}
            </div>
            <D.Close className="grid place-items-center h-9 w-9 -mr-2 -mt-1 rounded-lg text-cacao-500 hover:bg-azucar hover:text-cacao" aria-label="Cerrar">
              <X className="h-5 w-5" />
            </D.Close>
          </div>
          {children}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}

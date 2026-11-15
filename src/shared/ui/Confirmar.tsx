import { Boton } from "./Boton";
import { Dialogo } from "./Dialogo";
import type { ReactNode } from "react";

interface Props {
  abierto: boolean;
  alCambiar: (abierto: boolean) => void;
  titulo: string;
  children: ReactNode;
  accion: string;
  alConfirmar: () => void;
  cargando?: boolean;
}

/** Confirmación para acciones que no se deshacen fácilmente (desactivar, anular). */
export function Confirmar({ abierto, alCambiar, titulo, children, accion, alConfirmar, cargando }: Props) {
  return (
    <Dialogo abierto={abierto} alCambiar={alCambiar} titulo={titulo} ancho="max-w-[440px]">
      <div className="text-cacao-700 text-[15px] space-y-2">{children}</div>
      <div className="mt-6 flex justify-end gap-2">
        <Boton variante="secundario" onClick={() => alCambiar(false)}>Cancelar</Boton>
        <Boton variante="peligro" cargando={cargando} onClick={alConfirmar}>{accion}</Boton>
      </div>
    </Dialogo>
  );
}

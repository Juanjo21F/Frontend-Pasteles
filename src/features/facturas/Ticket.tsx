import type { ReactNode } from "react";
import { formatoFechaHora, pesos } from "@/shared/format";

/** Borde dentado del papel de la caja. */
function Dientes({ abajo }: { abajo?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 320 10" preserveAspectRatio="none" className={`block w-full h-2.5 text-white ${abajo ? "rotate-180" : ""}`}>
      <path fill="currentColor" d={"M0 10 " + Array.from({ length: 32 }, (_, i) => `L${i * 10 + 5} 2 L${i * 10 + 10} 10`).join(" ") + " Z"} />
    </svg>
  );
}

export const Separador = () => <div className="border-t-2 border-dashed border-azucar-600 my-4" aria-hidden />;

interface Props {
  numero?: string;
  fecha?: string;
  anulada?: boolean;
  children: ReactNode;
  className?: string;
}

/** El ticket que sale de la caja: papel blanco con bordes dentados y letra de impresora. */
export function PapelTicket({ numero, fecha, anulada, children, className = "" }: Props) {
  return (
    <div className={`imprimible relative drop-shadow-[0_10px_18px_rgba(46,31,39,0.14)] ${className}`}>
      <Dientes />
      <div className="bg-white px-6 py-5 font-ticket text-[14px] leading-relaxed text-cacao">
        <div className="text-center">
          <p className="font-bold text-[18px] tracking-wide">CakeManager</p>
          <p className="text-cacao-500 text-[12.5px]">Pastelería · Cúcuta, Norte de Santander</p>
          {numero
            ? <p className="mt-2 font-bold">{numero}</p>
            : <p className="mt-2 text-cacao-500">Venta en curso</p>}
          {fecha && <p className="text-cacao-500 text-[12.5px]">{formatoFechaHora(fecha)}</p>}
          {anulada && (
            <p className="mx-auto mt-3 w-fit rotate-[-5deg] border-2 border-error text-error font-bold px-3 py-0.5 rounded text-[16px] tracking-widest">
              ANULADA
            </p>
          )}
        </div>
        <Separador />
        {children}
      </div>
      <Dientes abajo />
    </div>
  );
}

/** Líneas de solo lectura, para una factura ya emitida. */
export function LineasTicket({ lineas, total, cliente }: {
  lineas: { codigoProducto: string; nombreProducto: string; precioUnitario: number; cantidad: number; subtotal: number }[];
  total: number;
  cliente: { nombre?: string; documento: string };
}) {
  return (
    <>
      <p><span className="text-cacao-500">Cliente </span>{cliente.nombre ?? "—"}</p>
      <p className="text-cacao-500 text-[12.5px]">Doc. {cliente.documento}</p>
      <Separador />
      <ul className="space-y-2">
        {lineas.map(l => (
          <li key={l.codigoProducto}>
            <p>{l.nombreProducto}</p>
            <p className="flex justify-between text-cacao-500 text-[13px]">
              <span>{l.cantidad} x {pesos(l.precioUnitario)}</span><span className="text-cacao">{pesos(l.subtotal)}</span>
            </p>
          </li>
        ))}
      </ul>
      <Separador />
      <p className="flex justify-between items-baseline font-bold text-[18px]"><span>Total</span><span>{pesos(total)}</span></p>
      <p className="mt-4 text-center text-cacao-500 text-[12.5px]">Gracias por su compra</p>
    </>
  );
}

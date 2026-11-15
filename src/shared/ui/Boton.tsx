import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";

type Variante = "principal" | "secundario" | "fantasma" | "peligro";

const estilos: Record<Variante, string> = {
  principal: "bg-frambuesa text-white hover:bg-frambuesa-700 disabled:bg-cacao-300",
  secundario: "bg-white text-cacao border border-azucar-600 hover:border-cacao-300",
  fantasma: "text-cacao-700 hover:bg-azucar",
  peligro: "bg-white text-error border border-error/40 hover:bg-error-50",
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante;
  cargando?: boolean;
}

export const Boton = forwardRef<HTMLButtonElement, Props>(function Boton(
  { variante = "principal", cargando, className = "", children, disabled, ...props }, ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || cargando}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 h-10 text-sm font-semibold transition-colors disabled:cursor-not-allowed ${estilos[variante]} ${className}`}
      {...props}
    >
      {cargando && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
});

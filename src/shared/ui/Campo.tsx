import { forwardRef, useId, type InputHTMLAttributes } from "react";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  etiqueta: string;
  error?: string;
  ayuda?: string;
}

export const Campo = forwardRef<HTMLInputElement, Props>(function Campo(
  { etiqueta, error, ayuda, className = "", id, ...props }, ref,
) {
  const generado = useId();
  const idCampo = id ?? generado;
  const idNota = `${idCampo}-nota`;
  return (
    <div className={className}>
      <label htmlFor={idCampo} className="block text-sm font-medium text-cacao-700 mb-1.5">{etiqueta}</label>
      <input
        ref={ref}
        id={idCampo}
        aria-invalid={!!error}
        aria-describedby={error || ayuda ? idNota : undefined}
        className={`w-full h-11 rounded-lg border bg-white px-3 text-[15px] text-cacao placeholder:text-cacao-300 transition-colors
          ${error ? "border-error" : "border-azucar-600 hover:border-cacao-300 focus:border-frambuesa"}`}
        {...props}
      />
      {(error || ayuda) && (
        <p id={idNota} className={`mt-1.5 text-[13px] ${error ? "text-error" : "text-cacao-500"}`}>{error ?? ayuda}</p>
      )}
    </div>
  );
});

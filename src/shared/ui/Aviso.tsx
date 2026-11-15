import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";

export function Aviso({ tipo = "error", children, detalles }: { tipo?: "error" | "exito"; children: ReactNode; detalles?: string[] }) {
  const error = tipo === "error";
  const Icono = error ? AlertCircle : CheckCircle2;
  return (
    <div role={error ? "alert" : "status"}
      className={`flex gap-3 rounded-lg px-4 py-3 text-sm ${error ? "bg-error-50 text-error" : "bg-pistacho-50 text-[#3F6328]"}`}>
      <Icono className="h-5 w-5 shrink-0 mt-px" aria-hidden />
      <div>
        <p className="font-medium">{children}</p>
        {!!detalles?.length && <ul className="mt-1 list-disc pl-4 text-[13px] opacity-90">{detalles.map(d => <li key={d}>{d}</li>)}</ul>}
      </div>
    </div>
  );
}

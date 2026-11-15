import { nivelStock } from "./types";

const estilo = {
  ok: "bg-pistacho-50 text-[#3F6328]",
  bajo: "bg-caramelo-50 text-caramelo-700",
  agotado: "bg-error-50 text-error",
};
const punto = { ok: "bg-pistacho", bajo: "bg-caramelo", agotado: "bg-error" };

/** Stock con color: suficiente, bajo (menos de 5) o agotado. El texto dice lo mismo que el color. */
export function Stock({ stock }: { stock: number }) {
  const n = nivelStock(stock);
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-pill px-2.5 h-6 text-[13px] font-medium ${estilo[n]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${punto[n]}`} aria-hidden />
      {n === "agotado" ? "Agotado" : `${stock} ${stock === 1 ? "unidad" : "unidades"}`}
    </span>
  );
}

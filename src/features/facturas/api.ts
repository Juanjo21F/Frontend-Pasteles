import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, json } from "@/shared/api/client";
import type { Factura, NuevaFactura } from "./types";

export const useFacturas = (desde: string, hasta: string) =>
  useQuery({
    queryKey: ["facturas", desde, hasta],
    queryFn: () => api<Factura[]>(`/api/facturas?desde=${desde}&hasta=${hasta}`),
    placeholderData: keepPreviousData,
  });

/** Emitir descuenta stock y crea una factura: se recargan productos, facturas y reportes. */
export function useEmitirFactura() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (f: NuevaFactura) => api<Factura>("/api/facturas", { method: "POST", body: json(f) }),
    onSuccess: () => ["productos", "facturas", "reporte"].forEach(k => qc.invalidateQueries({ queryKey: [k] })),
  });
}

/** Anular devuelve el stock. */
export function useAnularFactura() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (numero: string) => api<Factura>(`/api/facturas/${encodeURIComponent(numero)}/anulacion`, { method: "POST" }),
    onSuccess: () => ["productos", "facturas", "reporte"].forEach(k => qc.invalidateQueries({ queryKey: [k] })),
  });
}

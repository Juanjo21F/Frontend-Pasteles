import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, json } from "@/shared/api/client";
import type { Cliente } from "./types";

export const useClientes = (q: string) =>
  useQuery({
    queryKey: ["clientes", q],
    queryFn: () => api<Cliente[]>(`/api/clientes${q ? `?q=${encodeURIComponent(q)}` : ""}`),
    placeholderData: keepPreviousData,
  });

export function useGuardarCliente(existente: boolean) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (c: Cliente) => existente
      ? api<Cliente>(`/api/clientes/${encodeURIComponent(c.documento)}`, {
          method: "PUT", body: json({ nombre: c.nombre, telefono: c.telefono, correo: c.correo }) })
      : api<Cliente>("/api/clientes", { method: "POST", body: json(c) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["clientes"] }),
  });
}

export const useCliente = (documento: string | null) =>
  useQuery({
    queryKey: ["cliente", documento],
    queryFn: () => api<Cliente>(`/api/clientes/${encodeURIComponent(documento!)}`),
    enabled: !!documento,
    retry: false,
  });

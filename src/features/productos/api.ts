import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, json } from "@/shared/api/client";
import type { CambiosProducto, NuevoProducto, Producto } from "./types";

const CLAVE = ["productos"] as const;

export const useProductos = () =>
  useQuery({ queryKey: CLAVE, queryFn: () => api<Producto[]>("/api/productos") });

export function useCrearProducto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: NuevoProducto) => api<Producto>("/api/productos", { method: "POST", body: json(p) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: CLAVE }),
  });
}

export function useModificarProducto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ codigo, ...c }: CambiosProducto & { codigo: string }) =>
      api<Producto>(`/api/productos/${encodeURIComponent(codigo)}`, { method: "PUT", body: json(c) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: CLAVE }),
  });
}

export function useDesactivarProducto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (codigo: string) =>
      api<Producto>(`/api/productos/${encodeURIComponent(codigo)}/desactivar`, { method: "PATCH" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: CLAVE }),
  });
}

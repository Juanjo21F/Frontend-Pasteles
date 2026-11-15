import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, json } from "@/shared/api/client";
import type { Rol } from "@/shared/auth/session";
import type { Usuario } from "./types";

const CLAVE = ["usuarios"] as const;

export const useUsuarios = () =>
  useQuery({ queryKey: CLAVE, queryFn: () => api<Usuario[]>("/api/auth/users") });

/** AuthCore solo agrega roles: no hay endpoint para quitarlos. */
export const asignarRol = (id: number, role: Rol) =>
  api<void>(`/api/auth/users/${id}/roles`, { method: "POST", body: json({ role }) });

export function useAsignarAdmin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => asignarRol(id, "ADMIN"),
    onSuccess: () => qc.invalidateQueries({ queryKey: CLAVE }),
  });
}

/** El registro es público en AuthCore; no se envía el token del administrador. */
export function useRegistrarUsuario() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ username, password, admin }: { username: string; password: string; admin: boolean }) => {
      const nuevo = await api<{ id: number; username: string }>("/api/auth/register", {
        method: "POST", body: json({ username, password }), publico: true,
      });
      if (admin) await asignarRol(nuevo.id, "ADMIN");
      return nuevo;
    },
    onSettled: () => qc.invalidateQueries({ queryKey: CLAVE }),
  });
}

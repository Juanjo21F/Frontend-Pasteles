import { api, json } from "@/shared/api/client";

export const iniciarSesion = (usuario: string, clave: string) =>
  api<{ token: string }>("/api/auth/login", {
    method: "POST",
    body: json({ username: usuario, password: clave }),
    publico: true,
  });

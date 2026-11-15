import type { Rol } from "@/shared/auth/session";

export interface Usuario {
  id: number;
  username: string;
  roles: Rol[];
}

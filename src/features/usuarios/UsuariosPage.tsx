import { useMemo, useState } from "react";
import { Info, ShieldCheck, UserPlus, UserRound } from "lucide-react";
import { ApiError } from "@/shared/api/client";
import { useSesion } from "@/shared/auth/useSesion";
import { Aviso } from "@/shared/ui/Aviso";
import { Boton } from "@/shared/ui/Boton";
import { Buscador } from "@/shared/ui/Buscador";
import { Esqueleto } from "@/shared/ui/Cargando";
import { Confirmar } from "@/shared/ui/Confirmar";
import { Dialogo } from "@/shared/ui/Dialogo";
import { Encabezado } from "@/shared/ui/Encabezado";
import { useAvisar } from "@/shared/ui/Notificaciones";
import { Vacio } from "@/shared/ui/Vacio";
import { useAsignarAdmin, useUsuarios } from "./api";
import { FormularioUsuario } from "./FormularioUsuario";
import type { Usuario } from "./types";

const esAdministrador = (u: Usuario) => u.roles.includes("ADMIN");

export function UsuariosPage() {
  const sesion = useSesion();
  const avisar = useAvisar();
  const { data: usuarios, isLoading, error } = useUsuarios();
  const asignar = useAsignarAdmin();
  const [texto, setTexto] = useState("");
  const [creando, setCreando] = useState(false);
  const [porAscender, setPorAscender] = useState<Usuario | null>(null);

  const visibles = useMemo(() => {
    const t = texto.trim().toLowerCase();
    return [...(usuarios ?? [])]
      .sort((a, b) => Number(esAdministrador(b)) - Number(esAdministrador(a)) || a.username.localeCompare(b.username))
      .filter(u => !t || u.username.toLowerCase().includes(t));
  }, [usuarios, texto]);
  const admins = (usuarios ?? []).filter(esAdministrador).length;

  const ascender = async () => {
    if (!porAscender) return;
    try {
      await asignar.mutateAsync(porAscender.id);
      avisar(`${porAscender.username} ahora es administrador`);
      setPorAscender(null);
    } catch (e) {
      avisar((e as ApiError).message, "error");
    }
  };

  return (
    <>
      <Encabezado titulo="Usuarios" descripcion="Quién puede entrar al sistema y con qué permisos."
        acciones={<Boton onClick={() => setCreando(true)}><UserPlus className="h-4 w-4" aria-hidden />Crear usuario</Boton>} />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Buscador valor={texto} alCambiar={setTexto} etiqueta="Buscar por usuario" />
        {usuarios && (
          <p className="text-[13.5px] text-cacao-500">
            {usuarios.length} {usuarios.length === 1 ? "usuario" : "usuarios"}, {admins} {admins === 1 ? "administrador" : "administradores"}
          </p>
        )}
      </div>

      {error && <Aviso>{(error as ApiError).message}</Aviso>}
      {isLoading && <div className="space-y-2">{Array.from({ length: 4 }, (_, i) => <Esqueleto key={i} className="h-16" />)}</div>}
      {usuarios && visibles.length === 0 && (
        <Vacio icono={UserRound} titulo={`Nadie se llama «${texto.trim()}»`}>Revisa cómo está escrito o crea el usuario.</Vacio>
      )}

      {visibles.length > 0 && (
        <ul className="rounded-xl border border-azucar-600 bg-white divide-y divide-azucar">
          {visibles.map(u => {
            const admin = esAdministrador(u);
            const yo = u.username === sesion?.usuario;
            return (
              <li key={u.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5">
                <span aria-hidden className={`grid place-items-center h-10 w-10 rounded-full font-display font-bold text-[17px] uppercase
                  ${admin ? "bg-frambuesa text-white" : "bg-azucar text-cacao-700"}`}>{u.username[0]}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium truncate">{u.username}{yo && <span className="text-cacao-500 font-normal"> (tú)</span>}</p>
                  <p className="text-[13px] text-cacao-500">
                    {admin ? "Vende y administra productos, facturas, reporte y usuarios" : "Vende, registra clientes y consulta facturas"}
                  </p>
                </div>
                <span className={`inline-flex items-center gap-1.5 rounded-pill px-2.5 h-7 text-[13px] font-medium
                  ${admin ? "bg-frambuesa-50 text-frambuesa-700" : "bg-azucar text-cacao-700"}`}>
                  {admin ? <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> : <UserRound className="h-3.5 w-3.5" aria-hidden />}
                  {admin ? "Administrador" : "Vendedor"}
                </span>
                <div className="w-full sm:w-auto sm:min-w-[180px] flex sm:justify-end">
                  {!admin && <Boton variante="secundario" onClick={() => setPorAscender(u)}>Hacer administrador</Boton>}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-4 flex gap-2 text-[13.5px] text-cacao-500 max-w-[70ch]">
        <Info className="h-4 w-4 shrink-0 mt-0.5" aria-hidden />
        Los permisos viajan dentro de la sesión: un cambio de rol se aplica la próxima vez que esa persona inicie sesión.
      </p>

      <Dialogo abierto={creando} alCambiar={setCreando} titulo="Crear usuario" descripcion="La persona entra con este usuario y contraseña.">
        <FormularioUsuario alTerminar={() => setCreando(false)} />
      </Dialogo>

      <Confirmar abierto={!!porAscender} alCambiar={a => !a && setPorAscender(null)} titulo={`¿Hacer administrador a ${porAscender?.username ?? ""}?`}
        accion="Hacer administrador" alConfirmar={ascender} cargando={asignar.isPending}>
        <p>Podrá cambiar precios, desactivar productos, anular facturas, ver el reporte y crear usuarios.</p>
        <p>Desde aquí no se puede quitar este permiso después.</p>
      </Confirmar>
    </>
  );
}

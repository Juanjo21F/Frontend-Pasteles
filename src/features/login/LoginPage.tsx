import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff } from "lucide-react";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ApiError } from "@/shared/api/client";
import { guardarToken } from "@/shared/auth/session";
import { useSesion } from "@/shared/auth/useSesion";
import { Boton } from "@/shared/ui/Boton";
import { Campo } from "@/shared/ui/Campo";
import { Aviso } from "@/shared/ui/Aviso";
import { iniciarSesion } from "./api";

const esquema = z.object({
  usuario: z.string().trim().min(1, "Escribe tu usuario"),
  clave: z.string().min(1, "Escribe tu contraseña"),
});
type Datos = z.infer<typeof esquema>;

export function LoginPage() {
  const sesion = useSesion();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const [params] = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [verClave, setVerClave] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Datos>({ resolver: zodResolver(esquema) });

  const destino = (ubicacion.state as { desde?: string } | null)?.desde ?? "/vitrina";
  if (sesion) return <Navigate to={destino} replace />;

  const enviar = async ({ usuario, clave }: Datos) => {
    setError(null);
    try {
      const { token } = await iniciarSesion(usuario, clave);
      if (!guardarToken(token)) throw new ApiError(500, "El servidor devolvió un token que no se pudo leer.");
      navegar(destino, { replace: true });
    } catch (e) {
      const err = e as ApiError;
      setError(err.status === 401 || err.status === 400 ? "Usuario o contraseña incorrectos." : err.message);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <section className="relative bg-cacao text-azucar px-8 py-10 lg:px-14 lg:py-14 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center gap-3">
          <img src="/favicon.svg" alt="" className="h-9 w-9" />
          <span className="font-display text-lg font-semibold text-white">CakeManager</span>
        </div>
        <div className="my-14 lg:my-0">
          <h1 className="font-display font-extrabold text-white leading-[0.95] tracking-[-0.03em] text-[52px] sm:text-[68px] xl:text-[84px]">
            El mostrador,<br />en orden.
          </h1>
          <p className="mt-6 text-lg text-cacao-300 max-w-[34ch]">
            Inventario, ventas y facturas de la pastelería en un solo lugar.
          </p>
        </div>
        <p className="text-sm text-cacao-300">Proyecto Integrador, Universidad de Pamplona</p>
        {/* Borde dentado de ticket: une el panel con el formulario */}
        <svg aria-hidden className="hidden lg:block absolute top-0 right-0 h-full w-4 text-merengue" preserveAspectRatio="none" viewBox="0 0 16 400">
          <path fill="currentColor" d={"M16 0 " + Array.from({ length: 40 }, (_, i) => `L6 ${i * 10 + 5} L16 ${i * 10 + 10}`).join(" ") + " Z"} />
        </svg>
        <svg aria-hidden className="lg:hidden absolute bottom-0 left-0 w-full h-3 text-merengue" preserveAspectRatio="none" viewBox="0 0 400 12">
          <path fill="currentColor" d={"M0 12 " + Array.from({ length: 40 }, (_, i) => `L${i * 10 + 5} 4 L${i * 10 + 10} 12`).join(" ") + " Z"} />
        </svg>
      </section>

      <main className="flex items-center justify-center px-6 py-12">
        <form onSubmit={handleSubmit(enviar)} noValidate className="w-full max-w-[380px] space-y-5">
          <div>
            <h2 className="text-[28px] font-bold">Inicia sesión</h2>
            <p className="mt-1 text-cacao-500">Usa el usuario que te asignó el administrador.</p>
          </div>

          {params.get("expirada") && !error && <Aviso>Tu sesión terminó. Inicia sesión de nuevo.</Aviso>}
          {error && <Aviso>{error}</Aviso>}

          <Campo etiqueta="Usuario" autoComplete="username" autoFocus error={errors.usuario?.message} {...register("usuario")} />
          <div className="relative">
            <Campo etiqueta="Contraseña" type={verClave ? "text" : "password"} autoComplete="current-password"
              error={errors.clave?.message} {...register("clave")} />
            <button type="button" onClick={() => setVerClave(v => !v)}
              className="absolute right-2 top-[30px] grid place-items-center h-9 w-9 rounded-md text-cacao-500 hover:text-cacao"
              aria-label={verClave ? "Ocultar contraseña" : "Mostrar contraseña"}>
              {verClave ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <Boton type="submit" cargando={isSubmitting} className="w-full h-11 text-[15px]">Entrar</Boton>
        </form>
      </main>
    </div>
  );
}

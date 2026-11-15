import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ApiError } from "@/shared/api/client";
import { Aviso } from "@/shared/ui/Aviso";
import { Boton } from "@/shared/ui/Boton";
import { Campo } from "@/shared/ui/Campo";
import { useAvisar } from "@/shared/ui/Notificaciones";
import { useRegistrarUsuario } from "./api";

const esquema = z.object({
  username: z.string().trim().min(3, "Mínimo 3 caracteres").max(50, "Máximo 50 caracteres")
    .regex(/^\S+$/, "Sin espacios"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
  confirmacion: z.string(),
  admin: z.boolean(),
}).refine(d => d.password === d.confirmacion, { path: ["confirmacion"], message: "Las contraseñas no coinciden" });
type Datos = z.infer<typeof esquema>;

export function FormularioUsuario({ alTerminar }: { alTerminar: () => void }) {
  const registrar = useRegistrarUsuario();
  const avisar = useAvisar();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<Datos>({
    resolver: zodResolver(esquema),
    defaultValues: { username: "", password: "", confirmacion: "", admin: false },
  });
  const error = registrar.error as ApiError | null;

  const enviar = async (d: Datos) => {
    try {
      await registrar.mutateAsync({ username: d.username, password: d.password, admin: d.admin });
      avisar(`${d.username} ya puede iniciar sesión${d.admin ? " como administrador" : ""}`);
      alTerminar();
    } catch (e) {
      if ((e as ApiError).status === 409) setError("username", { message: "Ese nombre de usuario ya existe" });
    }
  };

  return (
    <form onSubmit={handleSubmit(enviar)} noValidate className="space-y-4">
      {error && error.status !== 409 && <Aviso>{error.message}</Aviso>}
      <Campo etiqueta="Usuario" autoComplete="off" placeholder="maria.caja" error={errors.username?.message} {...register("username")} />
      <div className="grid sm:grid-cols-2 gap-4">
        <Campo etiqueta="Contraseña" type="password" autoComplete="new-password" error={errors.password?.message} {...register("password")} />
        <Campo etiqueta="Repite la contraseña" type="password" autoComplete="new-password" error={errors.confirmacion?.message} {...register("confirmacion")} />
      </div>
      <label className="flex items-start gap-3 rounded-xl border border-azucar-600 p-3.5 cursor-pointer hover:border-cacao-300 has-[:checked]:border-frambuesa has-[:checked]:bg-frambuesa-50">
        <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#B8235A]" {...register("admin")} />
        <span>
          <span className="block font-medium">Es administrador</span>
          <span className="block text-[13.5px] text-cacao-500">Podrá cambiar productos, anular facturas, ver el reporte y crear usuarios. Este permiso no se puede quitar después.</span>
        </span>
      </label>
      <div className="flex justify-end gap-2 pt-2">
        <Boton type="button" variante="secundario" onClick={alTerminar}>Cancelar</Boton>
        <Boton type="submit" cargando={isSubmitting}>Crear usuario</Boton>
      </div>
    </form>
  );
}

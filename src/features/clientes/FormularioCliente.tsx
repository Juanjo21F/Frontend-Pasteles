import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ApiError } from "@/shared/api/client";
import { Aviso } from "@/shared/ui/Aviso";
import { Boton } from "@/shared/ui/Boton";
import { Campo } from "@/shared/ui/Campo";
import { useAvisar } from "@/shared/ui/Notificaciones";
import { useGuardarCliente } from "./api";
import type { Cliente } from "./types";

const opcional = (re: RegExp, msg: string) =>
  z.string().trim().refine(v => !v || re.test(v), msg).transform(v => v || null);

// Mismas reglas del dominio (Documento, Cliente).
const esquema = z.object({
  documento: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{5,20}$/, "De 5 a 20 letras o números, sin espacios"),
  nombre: z.string().trim().min(1, "Escribe el nombre").max(120, "Máximo 120 caracteres"),
  telefono: opcional(/^[0-9+()\-\s]{7,20}$/, "Entre 7 y 20 dígitos"),
  correo: opcional(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, "Escribe un correo válido, como nombre@correo.com"),
});
type Entrada = z.input<typeof esquema>;
type Salida = z.output<typeof esquema>;

export function FormularioCliente({ cliente, alTerminar }: { cliente?: Cliente; alTerminar: (c?: Cliente) => void }) {
  const edicion = !!cliente;
  const guardar = useGuardarCliente(edicion);
  const avisar = useAvisar();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<Entrada, unknown, Salida>({
    resolver: zodResolver(esquema),
    defaultValues: { documento: cliente?.documento ?? "", nombre: cliente?.nombre ?? "", telefono: cliente?.telefono ?? "", correo: cliente?.correo ?? "" },
  });
  const error = guardar.error as ApiError | null;

  const enviar = async (d: Salida) => {
    try {
      const guardado = await guardar.mutateAsync(d);
      avisar(edicion ? `Datos de ${d.nombre} actualizados` : `${d.nombre} quedó registrado`);
      alTerminar(guardado);
    } catch (e) {
      if ((e as ApiError).status === 409) setError("documento", { message: "Ya hay un cliente con este documento" });
    }
  };

  return (
    <form onSubmit={handleSubmit(enviar)} noValidate className="space-y-4">
      {error && error.status !== 409 && <Aviso>{error.message}</Aviso>}
      <Campo etiqueta="Documento" inputMode="text" placeholder="1090123456" disabled={edicion} className="uppercase-input"
        ayuda={edicion ? "Identifica al cliente; no cambia" : undefined} error={errors.documento?.message} {...register("documento")} />
      <Campo etiqueta="Nombre completo" placeholder="Ana Pérez" error={errors.nombre?.message} {...register("nombre")} />
      <div className="grid sm:grid-cols-2 gap-4">
        <Campo etiqueta="Teléfono (opcional)" type="tel" placeholder="3001234567" error={errors.telefono?.message} {...register("telefono")} />
        <Campo etiqueta="Correo (opcional)" type="email" placeholder="ana@correo.com" error={errors.correo?.message} {...register("correo")} />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Boton type="button" variante="secundario" onClick={() => alTerminar()}>Cancelar</Boton>
        <Boton type="submit" cargando={isSubmitting}>{edicion ? "Guardar cambios" : "Registrar cliente"}</Boton>
      </div>
    </form>
  );
}

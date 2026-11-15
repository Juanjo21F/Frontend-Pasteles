import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ApiError } from "@/shared/api/client";
import { Aviso } from "@/shared/ui/Aviso";
import { Boton } from "@/shared/ui/Boton";
import { Campo } from "@/shared/ui/Campo";
import { useAvisar } from "@/shared/ui/Notificaciones";
import { useCrearProducto, useModificarProducto } from "./api";
import type { Producto } from "./types";

const vacioANulo = (v: unknown) => (v === "" || v === null ? undefined : v);

// Mismas reglas del dominio (CodigoProducto, Producto) para avisar antes de enviar.
const esquema = z.object({
  codigo: z.string().trim().toUpperCase()
    .regex(/^[A-Z0-9][A-Z0-9-]{1,19}$/, "De 2 a 20 caracteres: letras, números y guion"),
  nombre: z.string().trim().min(1, "Escribe el nombre").max(120, "Máximo 120 caracteres"),
  categoria: z.string().trim().min(1, "Escribe la categoría").max(60, "Máximo 60 caracteres"),
  precio: z.preprocess(vacioANulo, z.coerce.number({ required_error: "Escribe el precio", invalid_type_error: "Escribe el precio" })
    .positive("Debe ser mayor que cero")),
  stock: z.preprocess(vacioANulo, z.coerce.number({ required_error: "Escribe el stock", invalid_type_error: "Escribe el stock" })
    .int("Sin decimales").min(0, "No puede ser negativo")),
});
type Datos = z.infer<typeof esquema>;

interface Props {
  producto?: Producto;           // si llega, es edición
  categorias: string[];
  alTerminar: () => void;
}

export function FormularioProducto({ producto, categorias, alTerminar }: Props) {
  const edicion = !!producto;
  const crear = useCrearProducto();
  const modificar = useModificarProducto();
  const avisar = useAvisar();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<Datos>({
    resolver: zodResolver(esquema),
    defaultValues: producto ?? { codigo: "", nombre: "", categoria: "", precio: undefined, stock: 0 },
  });
  const error = (crear.error ?? modificar.error) as ApiError | null;

  const enviar = async (d: Datos) => {
    try {
      if (edicion) {
        await modificar.mutateAsync({ codigo: d.codigo, nombre: d.nombre, categoria: d.categoria, precio: d.precio });
        avisar(`${d.nombre} actualizado`);
      } else {
        await crear.mutateAsync(d);
        avisar(`${d.nombre} agregado a la vitrina`);
      }
      alTerminar();
    } catch (e) {
      if ((e as ApiError).status === 409) setError("codigo", { message: "Ya existe un producto con este código" });
    }
  };

  return (
    <form onSubmit={handleSubmit(enviar)} noValidate className="space-y-4">
      {error && error.status !== 409 && <Aviso detalles={error.detalles}>{error.message}</Aviso>}
      <div className="grid sm:grid-cols-[150px_1fr] gap-4">
        <Campo etiqueta="Código" placeholder="TOR-040" disabled={edicion} className="uppercase-input"
          ayuda={edicion ? "No cambia" : undefined} error={errors.codigo?.message} {...register("codigo")} />
        <Campo etiqueta="Nombre" placeholder="Torta de maracuyá" error={errors.nombre?.message} {...register("nombre")} />
      </div>
      <Campo etiqueta="Categoría" list="categorias" placeholder="Tortas" error={errors.categoria?.message} {...register("categoria")} />
      <datalist id="categorias">{categorias.map(c => <option key={c} value={c} />)}</datalist>
      <div className="grid grid-cols-2 gap-4">
        <Campo etiqueta="Precio (COP)" type="number" inputMode="numeric" min={0} step={100} placeholder="52000"
          error={errors.precio?.message} {...register("precio")} />
        <Campo etiqueta="Stock" type="number" inputMode="numeric" min={0} disabled={edicion}
          ayuda={edicion ? "Cambia con las ventas" : undefined} error={errors.stock?.message} {...register("stock")} />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Boton type="button" variante="secundario" onClick={alTerminar}>Cancelar</Boton>
        <Boton type="submit" cargando={isSubmitting}>{edicion ? "Guardar cambios" : "Agregar producto"}</Boton>
      </div>
    </form>
  );
}

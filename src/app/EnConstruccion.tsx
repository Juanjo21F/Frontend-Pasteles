import { Hammer } from "lucide-react";
import { Encabezado } from "@/shared/ui/Encabezado";
import { Vacio } from "@/shared/ui/Vacio";

export function EnConstruccion({ titulo, que }: { titulo: string; que: string }) {
  return (
    <>
      <Encabezado titulo={titulo} />
      <Vacio icono={Hammer} titulo="Esta pantalla llega en la próxima etapa">{que}</Vacio>
    </>
  );
}

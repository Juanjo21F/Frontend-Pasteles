import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";

type Nota = { id: number; texto: string; tipo: "exito" | "error" };
const Contexto = createContext<(texto: string, tipo?: Nota["tipo"]) => void>(() => {});

/** Avisos breves arriba a la derecha que confirman lo que acaba de pasar ("Producto guardado"). */
export function ProveedorNotificaciones({ children }: { children: ReactNode }) {
  const [notas, setNotas] = useState<Nota[]>([]);
  const avisar = useCallback((texto: string, tipo: Nota["tipo"] = "exito") => {
    const id = Date.now() + Math.random();
    setNotas(n => [...n, { id, texto, tipo }]);
    window.setTimeout(() => setNotas(n => n.filter(x => x.id !== id)), 3800);
  }, []);
  return (
    <Contexto.Provider value={avisar}>
      {children}
      <div aria-live="polite" className="fixed z-50 top-4 right-4 left-4 sm:left-auto flex flex-col gap-2 items-end pointer-events-none">
        {notas.map(n => (
          <div key={n.id} className="pointer-events-auto flex items-center gap-2.5 rounded-xl bg-cacao text-white pl-3.5 pr-4 py-3 text-[14.5px] shadow-lg animate-[entrar_200ms_ease-out]">
            {n.tipo === "exito"
              ? <CheckCircle2 className="h-5 w-5 text-pistacho" aria-hidden />
              : <AlertCircle className="h-5 w-5 text-[#F59E8B]" aria-hidden />}
            {n.texto}
          </div>
        ))}
      </div>
    </Contexto.Provider>
  );
}

export const useAvisar = () => useContext(Contexto);

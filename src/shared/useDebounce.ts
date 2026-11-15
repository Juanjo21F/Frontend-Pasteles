import { useEffect, useState } from "react";

/** El valor, pero solo después de que deja de cambiar por `ms` milisegundos (para no buscar en cada tecla). */
export function useDebounce<T>(valor: T, ms = 300): T {
  const [v, setV] = useState(valor);
  useEffect(() => { const t = window.setTimeout(() => setV(valor), ms); return () => window.clearTimeout(t); }, [valor, ms]);
  return v;
}

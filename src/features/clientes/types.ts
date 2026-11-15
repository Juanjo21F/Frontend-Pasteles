/** Igual a ClienteResponse del Domain Service. El identificador es el documento. */
export interface Cliente {
  documento: string;
  nombre: string;
  telefono: string | null;
  correo: string | null;
}

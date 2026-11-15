/** Igual a FacturaResponse del Domain Service. */
export interface LineaFactura {
  codigoProducto: string;
  nombreProducto: string;
  precioUnitario: number;
  cantidad: number;
  subtotal: number;
}
export interface Factura {
  numero: string;
  fechaEmision: string; // ISO local, sin zona
  clienteDocumento: string;
  estado: "EMITIDA" | "ANULADA";
  lineas: LineaFactura[];
  total: number;
}
export interface NuevaFactura {
  clienteDocumento: string;
  lineas: { codigoProducto: string; cantidad: number }[];
}

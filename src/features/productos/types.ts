/** Igual a ProductoResponse del Domain Service. El identificador es el código. */
export interface Producto {
  codigo: string;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  activo: boolean;
}
export type NuevoProducto = Omit<Producto, "activo">;
export type CambiosProducto = Pick<Producto, "nombre" | "categoria" | "precio">;

export const STOCK_BAJO = 5;
export type NivelStock = "agotado" | "bajo" | "ok";
export const nivelStock = (stock: number): NivelStock => (stock <= 0 ? "agotado" : stock < STOCK_BAJO ? "bajo" : "ok");

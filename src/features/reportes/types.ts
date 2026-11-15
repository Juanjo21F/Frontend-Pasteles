export interface FilaReporte {
  codigo: string;
  nombre: string;
  cantidadVendida: number;
  ingresos: number;
}

export interface ReporteMensual {
  periodo: string; // AAAA-MM
  productos: FilaReporte[];
  totalUnidades: number;
  totalIngresos: number;
}

export interface Mes { anio: number; mes: number } // mes de 1 a 12

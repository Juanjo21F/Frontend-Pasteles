import type { ReporteMensual } from "./types";

/** CSV con separador ";" y BOM para que Excel en español lo abra con tildes y columnas bien. */
export function descargarCsv(r: ReporteMensual) {
  const celda = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const filas = [
    ["Código", "Producto", "Unidades vendidas", "Ingresos", "Participación %"],
    ...r.productos.map(p => [p.codigo, p.nombre, p.cantidadVendida, p.ingresos,
      r.totalIngresos ? ((p.ingresos / r.totalIngresos) * 100).toFixed(1).replace(".", ",") : "0"]),
    ["", "Total", r.totalUnidades, r.totalIngresos, "100"],
  ];
  const texto = "﻿" + filas.map(f => f.map(celda).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([texto], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `reporte-ventas-${r.periodo}.csv` });
  document.body.append(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

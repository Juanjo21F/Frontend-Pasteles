import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/shared/api/client";
import type { Mes, ReporteMensual } from "./types";

export const useReporte = ({ anio, mes }: Mes) =>
  useQuery({
    queryKey: ["reporte", anio, mes],
    queryFn: () => api<ReporteMensual>(`/api/reportes/ventas-mensuales?anio=${anio}&mes=${mes}`),
    placeholderData: keepPreviousData,
  });

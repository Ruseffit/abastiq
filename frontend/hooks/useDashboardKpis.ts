// hooks/useDashboardKpis.ts
"use client";

import { useState, useEffect } from "react";

export type Rol = "admin" | "farmaceutico" | "medico" | "proveedor";

export interface DashboardData {
  kpis: Record<string, number | string>;
  graficoBarras?: {
    labels: string[];
    datasets: { label: string; data: number[] }[];
  };
  graficoLinea?: {
    labels: string[];
    datasets: { label: string; data: number[]; dashed?: boolean }[];
  };
  graficoDona?: { labels: string[]; data: number[] };
  tabla?: Record<string, unknown>[];
}

// ---------------------------------------------------------------------------
// Mock data — se usa cuando la API no responde (ej. desarrollo sin backend)
// ---------------------------------------------------------------------------
const MOCK: Record<Rol, DashboardData> = {
  admin: {
    kpis: {
      totalMedicamentos: 1240,
      alertasActivas: 17,
      pedidosPendientes: 34,
      usuariosSistema: 210,
    },
    graficoBarras: {
      labels: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"],
      datasets: [
        { label: "Entradas", data: [42, 58, 35, 70, 53, 20, 15] },
        { label: "Salidas",  data: [30, 45, 60, 55, 48, 18, 10] },
      ],
    },
    graficoLinea: {
      labels: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul"],
      datasets: [
        { label: "Demanda real",        data: [110, 130, 125, 150, 145, 160, 175] },
        { label: "Demanda proyectada",  data: [115, 135, 130, 155, 150, 165, 185], dashed: true },
      ],
    },
    tabla: [
      { medicamento: "Paracetamol 500mg",  severidad: "Critica", fecha: "2023-10-27 09:30" },
      { medicamento: "Amoxicilina 1g",     severidad: "Alta",    fecha: "2023-10-27 08:15" },
      { medicamento: "Ibuprofeno 600mg",   severidad: "Media",   fecha: "2023-10-26 17:00" },
      { medicamento: "Omeprazol 20mg",     severidad: "Media",   fecha: "2023-10-26 14:00" },
      { medicamento: "Insulina Glargina",  severidad: "Alta",    fecha: "2023-10-25 11:30" },
    ],
  },
  farmaceutico: {
    kpis: { stockCritico: 5, entradasHoy: 12, salidasHoy: 28, porVencer: 9 },
    graficoDona: {
      labels: ["Analgésicos", "Antibióticos", "Cardiovascular", "Oncológicos", "Otros"],
      data: [320, 215, 180, 95, 430],
    },
    tabla: [
      { medicamento: "Paracetamol 500mg",  stock: 8,  minimo: 50, estado: "Critica" },
      { medicamento: "Amoxicilina 1g",     stock: 15, minimo: 40, estado: "Alta"    },
      { medicamento: "Ibuprofeno 600mg",   stock: 20, minimo: 60, estado: "Alta"    },
      { medicamento: "Omeprazol 20mg",     stock: 30, minimo: 50, estado: "Media"   },
      { medicamento: "Insulina Glargina",  stock: 12, minimo: 30, estado: "Alta"    },
    ],
  },
  medico: {
    kpis: {
      solicitudesActivas: 3,
      aprobadas: 14,
      disponiblesHoy: 87,
      alertasDesabastecimiento: 2,
    },
    graficoLinea: {
      labels: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"],
      datasets: [
        { label: "Paracetamol 500mg", data: [120, 115, 130, 125, 140, 135, 145] },
        { label: "Amoxicilina 1g",    data: [80,  85,  78,  90,  88,  82,  95]  },
        { label: "Ibuprofeno 600mg",  data: [60,  55,  65,  58,  70,  62,  68]  },
      ],
    },
    tabla: [
      { id: "SOL-001", medicamento: "Paracetamol 500mg", cantidad: 50, fecha: "2023-10-27", estado: "Aprobado"  },
      { id: "SOL-002", medicamento: "Amoxicilina 1g",    cantidad: 20, fecha: "2023-10-26", estado: "Pendiente" },
      { id: "SOL-003", medicamento: "Ibuprofeno 600mg",  cantidad: 30, fecha: "2023-10-25", estado: "Aprobado"  },
      { id: "SOL-004", medicamento: "Omeprazol 20mg",    cantidad: 15, fecha: "2023-10-24", estado: "Rechazado" },
      { id: "SOL-005", medicamento: "Insulina Glargina", cantidad: 10, fecha: "2023-10-23", estado: "Pendiente" },
    ],
  },
  proveedor: {
    kpis: { pedidosRecibidos: 45, enProceso: 12, entregados: 28, valorMes: "S/ 48,500" },
    graficoBarras: {
      labels: ["Sem 1", "Sem 2", "Sem 3", "Sem 4"],
      datasets: [
        { label: "Pedidos recibidos",  data: [12, 15, 10, 8] },
        { label: "Pedidos entregados", data: [10, 13,  9, 6] },
      ],
    },
    tabla: [
      { id: "PED-201", hospital: "Hospital Nacional",       estado: "En proceso", fechaEstimada: "2023-10-30", valor: "S/ 8,200"  },
      { id: "PED-202", hospital: "Clínica San Pablo",       estado: "Pendiente",  fechaEstimada: "2023-11-02", valor: "S/ 5,400"  },
      { id: "PED-203", hospital: "ESSALUD Miraflores",      estado: "En proceso", fechaEstimada: "2023-10-29", valor: "S/ 12,100" },
      { id: "PED-204", hospital: "Hospital Rebagliati",     estado: "Entregado",  fechaEstimada: "2023-10-27", valor: "S/ 3,800"  },
      { id: "PED-205", hospital: "Clínica Ricardo Palma",   estado: "Pendiente",  fechaEstimada: "2023-11-05", valor: "S/ 7,600"  },
    ],
  },
};

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------
export function useDashboardKpis(rol: Rol) {
  const [data, setData]       = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);

    fetch(`/api/reportes/kpis-dashboard?rol=${rol}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<DashboardData>;
      })
      .then((json) => {
        if (!cancelled) setData(json);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          // En desarrollo usamos mock; en producción exponemos el error
          if (process.env.NODE_ENV === "development") {
            setData(MOCK[rol]);
          } else {
            setError(err instanceof Error ? err.message : "Error al cargar datos");
          }
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [rol]);

  return { data, loading, error };
}

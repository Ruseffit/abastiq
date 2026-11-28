// app/dashboard/farmaceutico/page.tsx
"use client";

import type { ReactNode } from "react";
import KpiCard from "@/components/dashboard/KpiCard";
import GraficoDona from "@/components/dashboard/GraficoDona";
import TablaReciente, { type TablaColumna } from "@/components/dashboard/TablaReciente";
import { KpiSkeleton, ChartSkeleton, TablaSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { useDashboardKpis } from "@/hooks/useDashboardKpis";
import Link from "next/link";

// â”€â”€ Icons â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function IconWarning() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  );
}
function IconArrowDown() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
    </svg>
  );
}
function IconArrowUp() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
    </svg>
  );
}
function IconClock() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

// â”€â”€ Columnas tabla â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const columnas: TablaColumna[] = [
  { key: "medicamento", header: "Medicamento" },
  { key: "stock",       header: "Stock actual" },
  { key: "minimo",      header: "MÃ­nimo requerido" },
  {
    key: "estado",
    header: "Estado",
    badge: true,
    badgeMap: { Critica: "critica", Alta: "alta", Media: "media" },
  },
];

// â”€â”€ Acceso rÃ¡pido â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
interface AccesoRapidoProps {
  href: string;
  icon: ReactNode;
  label: string;
  variant?: "primary" | "secondary" | "alert";
}

function AccesoRapido({ href, icon, label, variant = "primary" }: AccesoRapidoProps) {
  const base =
    "flex items-center gap-3 px-5 py-3.5 rounded-xl font-medium text-sm transition-colors";
  const styles: Record<NonNullable<AccesoRapidoProps["variant"]>, string> = {
    primary:   `${base} bg-[#0F6E56] text-white hover:bg-[#0d5e49]`,
    secondary: `${base} bg-white border border-gray-200 text-gray-700 hover:bg-gray-50`,
    alert:     `${base} bg-[#E24B4A] text-white hover:bg-red-600`,
  };
  return (
    <Link href={href} className={styles[variant]}>
      {icon}
      {label}
    </Link>
  );
}

// â”€â”€ Page â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export default function FarmaceuticoDashboardPage() {
  const { data, loading } = useDashboardKpis("farmaceutico");

  return (
    <div className="p-6 space-y-6 max-w-screen-xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">Control de inventario y stock farmacÃ©utico</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <KpiSkeleton key={i} />)
        ) : (
          <>
            <KpiCard
              label="Stock crÃ­tico"
              value={data?.kpis.stockCritico ?? 0}
              icon={<IconWarning />}
              variant="alert"
              sublabel="medicamentos bajo mÃ­nimo"
            />
            <KpiCard
              label="Entradas hoy"
              value={data?.kpis.entradasHoy ?? 0}
              icon={<IconArrowDown />}
              variant="success"
            />
            <KpiCard
              label="Salidas hoy"
              value={data?.kpis.salidasHoy ?? 0}
              icon={<IconArrowUp />}
              variant="default"
            />
            <KpiCard
              label="Por vencer"
              value={data?.kpis.porVencer ?? 0}
              icon={<IconClock />}
              variant="warning"
              sublabel="prÃ³ximos 30 dÃ­as"
            />
          </>
        )}
      </div>

      {/* Accesos rÃ¡pidos */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Accesos rÃ¡pidos</h2>
        <div className="flex flex-wrap gap-3">
          <AccesoRapido
            href="/dashboard/inventario/movimiento"
            icon={<IconArrowDown />}
            label="Registrar entrada"
            variant="primary"
          />
          <AccesoRapido
            href="/dashboard/inventario/movimiento"
            icon={<IconArrowUp />}
            label="Registrar salida"
            variant="secondary"
          />
          <AccesoRapido
            href="/dashboard/alertas"
            icon={<IconWarning />}
            label="Ver alertas"
            variant="alert"
          />
        </div>
      </div>

      {/* Dona + Tabla */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">
            CategorÃ­as de medicamentos
          </h2>
          {loading ? (
            <ChartSkeleton height={260} />
          ) : data?.graficoDona ? (
            <GraficoDona
              labels={data.graficoDona.labels}
              data={data.graficoDona.data}
              altura={260}
            />
          ) : (
            <p className="text-sm text-gray-400 py-16 text-center">Sin datos de categorÃ­as</p>
          )}
        </div>

        <div className="xl:col-span-3 bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-700">Medicamentos con stock bajo</h2>
            <a href="/dashboard/inventario" className="text-xs text-[#0F6E56] font-medium hover:underline">
              Ver inventario â†’
            </a>
          </div>
          {loading ? (
            <TablaSkeleton rows={5} />
          ) : (
            <TablaReciente
              columnas={columnas}
              filas={data?.tabla ?? []}
              emptyMessage="Todos los medicamentos tienen stock suficiente"
            />
          )}
        </div>
      </div>
    </div>
  );
}

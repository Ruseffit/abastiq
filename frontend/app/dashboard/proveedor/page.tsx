// app/dashboard/proveedor/page.tsx
"use client";

import KpiCard from "@/components/dashboard/KpiCard";
import GraficoBarras from "@/components/dashboard/GraficoBarras";
import TablaReciente, { type TablaColumna } from "@/components/dashboard/TablaReciente";
import { KpiSkeleton, ChartSkeleton, TablaSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { useDashboardKpis } from "@/hooks/useDashboardKpis";
import Link from "next/link";

// ── Icons ─────────────────────────────────────────────────────────────────────
function IconInbox() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
    </svg>
  );
}
function IconRefresh() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  );
}
function IconTruck() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
    </svg>
  );
}
function IconCash() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  );
}

// ── Columnas tabla ─────────────────────────────────────────────────────────────
const columnas: TablaColumna[] = [
  { key: "id",             header: "Pedido" },
  { key: "hospital",       header: "Hospital / Clínica" },
  {
    key: "estado",
    header: "Estado",
    badge: true,
    badgeMap: {
      "Pendiente":   "pendiente",
      "En proceso":  "en_proceso",
      "Entregado":   "entregado",
    },
  },
  { key: "fechaEstimada",  header: "Entrega estimada" },
  { key: "valor",          header: "Valor" },
];

// ── Page ───────────────────────────────────────────────────────────────────────
export default function ProveedorDashboardPage() {
  const { data, loading } = useDashboardKpis("proveedor");

  return (
    <div className="p-6 space-y-6 max-w-screen-xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Control de pedidos y entregas</p>
        </div>
        <Link
          href="/dashboard/pedidos?estado=pendiente"
          className="inline-flex items-center gap-2 bg-[#0F6E56] text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#0d5e49] transition-colors shadow-sm"
        >
          <IconInbox />
          Ver pedidos pendientes
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <KpiSkeleton key={i} />)
        ) : (
          <>
            <KpiCard
              label="Pedidos recibidos"
              value={data?.kpis.pedidosRecibidos ?? 0}
              icon={<IconInbox />}
              variant="default"
              sublabel="este mes"
            />
            <KpiCard
              label="En proceso"
              value={data?.kpis.enProceso ?? 0}
              icon={<IconRefresh />}
              variant="warning"
            />
            <KpiCard
              label="Entregados"
              value={data?.kpis.entregados ?? 0}
              icon={<IconTruck />}
              variant="success"
            />
            <KpiCard
              label="Valor del mes"
              value={data?.kpis.valorMes ?? "S/ 0"}
              icon={<IconCash />}
              variant="default"
            />
          </>
        )}
      </div>

      {/* Gráfico barras — pedidos por semana */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">
          Pedidos por semana — mes actual
        </h2>
        {loading ? (
          <ChartSkeleton height={260} />
        ) : data?.graficoBarras ? (
          <GraficoBarras
            labels={data.graficoBarras.labels}
            datasets={data.graficoBarras.datasets}
            altura={260}
          />
        ) : (
          <p className="text-sm text-gray-400 py-16 text-center">Sin datos de pedidos</p>
        )}
      </div>

      {/* Tabla pedidos activos */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-700">Pedidos activos</h2>
          <a href="/dashboard/pedidos" className="text-xs text-[#0F6E56] font-medium hover:underline">
            Ver todos →
          </a>
        </div>
        {loading ? (
          <TablaSkeleton rows={5} />
        ) : (
          <TablaReciente
            columnas={columnas}
            filas={data?.tabla ?? []}
            emptyMessage="No hay pedidos activos en este momento"
          />
        )}
      </div>
    </div>
  );
}

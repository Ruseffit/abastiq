// app/dashboard/medico/page.tsx
"use client";

import KpiCard from "@/components/dashboard/KpiCard";
import GraficoLinea from "@/components/dashboard/GraficoLinea";
import TablaReciente, { type TablaColumna } from "@/components/dashboard/TablaReciente";
import { KpiSkeleton, ChartSkeleton, TablaSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { useDashboardKpis } from "@/hooks/useDashboardKpis";
import Link from "next/link";

// ── Icons ─────────────────────────────────────────────────────────────────────
function IconDocument() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );
}
function IconCheckCircle() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
function IconPackage() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  );
}
function IconAlertCircle() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
function IconPlus() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
    </svg>
  );
}

// ── Columnas tabla ─────────────────────────────────────────────────────────────
const columnas: TablaColumna[] = [
  { key: "id",          header: "ID" },
  { key: "medicamento", header: "Medicamento" },
  { key: "cantidad",    header: "Cantidad" },
  { key: "fecha",       header: "Fecha" },
  {
    key: "estado",
    header: "Estado",
    badge: true,
    badgeMap: {
      Aprobado:  "aprobado",
      Pendiente: "pendiente",
      Rechazado: "rechazado",
    },
  },
];

// ── Page ───────────────────────────────────────────────────────────────────────
export default function MedicoDashboardPage() {
  const { data, loading } = useDashboardKpis("medico");

  return (
    <div className="p-6 space-y-6 max-w-screen-xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Seguimiento de solicitudes y disponibilidad</p>
        </div>
        <Link
          href="/dashboard/solicitudes/nueva"
          className="inline-flex items-center gap-2 bg-[#0F6E56] text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#0d5e49] transition-colors shadow-sm"
        >
          <IconPlus />
          Nueva solicitud
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <KpiSkeleton key={i} />)
        ) : (
          <>
            <KpiCard
              label="Mis solicitudes activas"
              value={data?.kpis.solicitudesActivas ?? 0}
              icon={<IconDocument />}
              variant="default"
            />
            <KpiCard
              label="Aprobadas"
              value={data?.kpis.aprobadas ?? 0}
              icon={<IconCheckCircle />}
              variant="success"
            />
            <KpiCard
              label="Disponibles hoy"
              value={data?.kpis.disponiblesHoy ?? 0}
              icon={<IconPackage />}
              variant="default"
              sublabel="medicamentos en stock"
            />
            <KpiCard
              label="Alertas desabastecimiento"
              value={data?.kpis.alertasDesabastecimiento ?? 0}
              icon={<IconAlertCircle />}
              variant="alert"
            />
          </>
        )}
      </div>

      {/* Gráfico disponibilidad */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">
          Disponibilidad de medicamentos frecuentes — últimos 7 días
        </h2>
        {loading ? (
          <ChartSkeleton height={280} />
        ) : data?.graficoLinea ? (
          <GraficoLinea
            labels={data.graficoLinea.labels}
            datasets={data.graficoLinea.datasets}
            altura={280}
          />
        ) : (
          <p className="text-sm text-gray-400 py-16 text-center">Sin datos de disponibilidad</p>
        )}
      </div>

      {/* Tabla mis últimas solicitudes */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-700">Mis últimas solicitudes</h2>
          <a href="/dashboard/solicitudes" className="text-xs text-[#0F6E56] font-medium hover:underline">
            Ver todas →
          </a>
        </div>
        {loading ? (
          <TablaSkeleton rows={5} />
        ) : (
          <TablaReciente
            columnas={columnas}
            filas={data?.tabla ?? []}
            emptyMessage="No tienes solicitudes registradas"
          />
        )}
      </div>
    </div>
  );
}

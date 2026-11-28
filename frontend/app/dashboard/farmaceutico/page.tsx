"use client";

import type { ReactNode } from "react";
import KpiCard from "@/components/dashboard/KpiCard";
import TablaReciente, { type TablaColumna } from "@/components/dashboard/TablaReciente";
import { KpiSkeleton, TablaSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { useDashboardKpis } from "@/hooks/useDashboardKpis";
import Link from "next/link";

function IconWarning() {
  return (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{width:24,height:24}}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  );
}
function IconArrowDown() {
  return (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{width:24,height:24}}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
    </svg>
  );
}
function IconArrowUp() {
  return (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{width:24,height:24}}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
    </svg>
  );
}
function IconClock() {
  return (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{width:24,height:24}}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
function IconBox() {
  return (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{width:24,height:24}}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  );
}
function IconClipboard() {
  return (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{width:24,height:24}}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  );
}

const columnas: TablaColumna[] = [
  { key: "medicamento", header: "Medicamento" },
  { key: "stock",       header: "Stock actual" },
  { key: "minimo",      header: "Minimo requerido" },
  {
    key: "estado",
    header: "Estado",
    badge: true,
    badgeMap: { Critica: "critica", Alta: "alta", Media: "media" },
  },
];

interface AccionCardProps {
  href: string;
  icon: ReactNode;
  title: string;
  desc: string;
  color: string;
  bg: string;
}

function AccionCard({ href, icon, title, desc, color, bg }: AccionCardProps) {
  return (
    <Link href={href} style={{ textDecoration: "none" }}>
      <div style={{
        background: "white",
        border: "1px solid #e5e7eb",
        borderRadius: 16,
        padding: "24px 20px",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        cursor: "pointer",
        transition: "box-shadow 0.2s, transform 0.2s",
        height: "100%",
      }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLDivElement).style.boxShadow = "0 8px 24px rgba(0,0,0,0.10)";
          (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)";
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
          (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
        }}
      >
        <div style={{
          width: 48, height: 48, borderRadius: 12,
          background: bg, color: color,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          {icon}
        </div>
        <div>
          <p style={{ fontSize: 15, fontWeight: 700, color: "#111827", margin: 0 }}>{title}</p>
          <p style={{ fontSize: 13, color: "#6b7280", margin: "4px 0 0" }}>{desc}</p>
        </div>
        <div style={{ marginTop: "auto", fontSize: 13, fontWeight: 600, color: color, display: "flex", alignItems: "center", gap: 4 }}>
          Ir ahora <span>→</span>
        </div>
      </div>
    </Link>
  );
}

export default function FarmaceuticoDashboardPage() {
  const { data, loading } = useDashboardKpis("farmaceutico");

  const now = new Date();
  const hora = now.getHours();
  const saludo = hora < 12 ? "Buenos días" : hora < 18 ? "Buenas tardes" : "Buenas noches";

  return (
    <div style={{ padding: "32px", fontFamily: "var(--font-sans)", maxWidth: 1200, margin: "0 auto" }}>

      {/* HERO BANNER */}
      <div style={{
        background: "linear-gradient(135deg, #0F6E56 0%, #1a9e7a 60%, #22c997 100%)",
        borderRadius: 20,
        padding: "36px 40px",
        marginBottom: 32,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        color: "white",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Círculos decorativos */}
        <div style={{ position: "absolute", right: -40, top: -40, width: 200, height: 200, borderRadius: "50%", background: "rgba(255,255,255,0.08)" }} />
        <div style={{ position: "absolute", right: 60, bottom: -60, width: 150, height: 150, borderRadius: "50%", background: "rgba(255,255,255,0.06)" }} />

        <div style={{ position: "relative" }}>
          <p style={{ fontSize: 14, opacity: 0.85, margin: "0 0 6px", fontWeight: 500 }}>
            {saludo}, Farmacéutico 👋
          </p>
          <h1 style={{ fontSize: 28, fontWeight: 800, margin: "0 0 10px", lineHeight: 1.2 }}>
            Panel de Control
          </h1>
          <p style={{ fontSize: 14, opacity: 0.8, margin: 0 }}>
            Gestiona el inventario, movimientos y alertas del sistema
          </p>
        </div>

        <div style={{
          background: "rgba(255,255,255,0.15)",
          borderRadius: 16,
          padding: "16px 24px",
          textAlign: "center",
          backdropFilter: "blur(8px)",
          position: "relative",
        }}>
          <p style={{ fontSize: 12, opacity: 0.85, margin: "0 0 4px" }}>Hoy</p>
          <p style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>
            {now.toLocaleDateString("es-PE", { day: "2-digit", month: "short" })}
          </p>
          <p style={{ fontSize: 12, opacity: 0.75, margin: "4px 0 0" }}>
            {now.toLocaleDateString("es-PE", { weekday: "long" })}
          </p>
        </div>
      </div>

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 32 }}>
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <KpiSkeleton key={i} />)
        ) : (
          <>
            <KpiCard label="Stock crítico" value={data?.kpis.stockCritico ?? 0} icon={<IconWarning />} variant="alert" sublabel="medicamentos bajo mínimo" />
            <KpiCard label="Entradas hoy" value={data?.kpis.entradasHoy ?? 0} icon={<IconArrowDown />} variant="success" />
            <KpiCard label="Salidas hoy" value={data?.kpis.salidasHoy ?? 0} icon={<IconArrowUp />} variant="default" />
            <KpiCard label="Por vencer" value={data?.kpis.porVencer ?? 0} icon={<IconClock />} variant="warning" sublabel="próximos 30 días" />
          </>
        )}
      </div>

      {/* ACCIONES RÁPIDAS */}
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, color: "#111827", marginBottom: 16 }}>
          Acciones rápidas
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
          <AccionCard
            href="/dashboard/inventario/movimiento"
            icon={<IconArrowDown />}
            title="Registrar entrada"
            desc="Ingresa nuevo stock al inventario"
            color="#0F6E56"
            bg="#dcfdf4"
          />
          <AccionCard
            href="/dashboard/inventario/movimiento"
            icon={<IconArrowUp />}
            title="Registrar salida"
            desc="Registra una salida de medicamentos"
            color="#1a7a5e"
            bg="#e6f7f2"
          />
          <AccionCard
            href="/dashboard/inventario"
            icon={<IconBox />}
            title="Ver inventario"
            desc="Consulta el stock de todos los medicamentos"
            color="#2563eb"
            bg="#dbeafe"
          />
          <AccionCard
            href="/dashboard/alertas"
            icon={<IconWarning />}
            title="Ver alertas"
            desc="Revisa alertas críticas del sistema"
            color="#dc2626"
            bg="#fee2e2"
          />
        </div>
      </div>

      {/* TABLA STOCK BAJO */}
      <div style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 16, overflow: "hidden" }}>
        <div style={{
          padding: "20px 24px",
          borderBottom: "1px solid #f3f4f6",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "linear-gradient(to right, #f9fafb, white)",
        }}>
          <div>
            <h2 style={{ fontSize: 15, fontWeight: 700, color: "#111827", margin: 0 }}>Medicamentos con stock bajo</h2>
            <p style={{ fontSize: 12, color: "#6b7280", margin: "2px 0 0" }}>Requieren atención inmediata</p>
          </div>
          <Link href="/dashboard/inventario" style={{
            fontSize: 13, color: "#0F6E56", fontWeight: 600,
            textDecoration: "none", display: "flex", alignItems: "center", gap: 4,
            background: "#dcfdf4", padding: "6px 14px", borderRadius: 8,
          }}>
            Ver inventario →
          </Link>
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
  );
}
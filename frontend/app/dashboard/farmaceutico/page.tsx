"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import KpiCard from "@/components/dashboard/KpiCard";
import TablaReciente, { type TablaColumna } from "@/components/dashboard/TablaReciente";
import { KpiSkeleton, TablaSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { useDashboardKpis } from "@/hooks/useDashboardKpis";
import Link from "next/link";

/* ─── íconos ─── */
function IconWarning() {
  return <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{width:20,height:20}}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>;
}
function IconArrowDown() {
  return <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{width:20,height:20}}><path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3"/></svg>;
}
function IconArrowUp() {
  return <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{width:20,height:20}}><path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>;
}
function IconClock() {
  return <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{width:20,height:20}}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>;
}
function IconBox() {
  return <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{width:20,height:20}}><path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>;
}
function IconClipboard() {
  return <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{width:20,height:20}}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>;
}
function IconChevron() {
  return <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{width:16,height:16}}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg>;
}
function IconTrendUp() {
  return <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{width:14,height:14}}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>;
}

/* ─── columnas tabla ─── */
const columnasTodos: TablaColumna[] = [
  { key: "medicamento", header: "Medicamento" },
  { key: "stock",       header: "Stock actual" },
  { key: "minimo",      header: "Mínimo requerido" },
  { key: "estado", header: "Estado", badge: true, badgeMap: { Critica: "critica", Alta: "alta", Media: "media" } },
];

/* ─── acción rápida sidebar ─── */
interface AccionProps { href: string; icon: ReactNode; title: string; desc: string; iconBg: string; iconColor: string; }
function AccionItem({ href, icon, title, desc, iconBg, iconColor }: AccionProps) {
  const [hov, setHov] = useState(false);
  return (
    <Link href={href} style={{ textDecoration: "none" }}>
      <div
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          display: "flex", alignItems: "center", gap: 12,
          padding: "12px 14px", borderRadius: 10,
          background: hov ? "#f8fafc" : "transparent",
          transition: "background 150ms ease", cursor: "pointer",
        }}
      >
        <div style={{
          width: 38, height: 38, borderRadius: 9, flexShrink: 0,
          background: iconBg, color: iconColor,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          {icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: "#1e293b", margin: 0 }}>{title}</p>
          <p style={{ fontSize: 12, color: "#94a3b8", margin: "2px 0 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{desc}</p>
        </div>
        <span style={{ color: "#cbd5e1", flexShrink: 0 }}><IconChevron /></span>
      </div>
    </Link>
  );
}

/* ─── mini sparkline svg ─── */
function Sparkline({ color = "#065f46" }: { color?: string }) {
  const pts = [30, 45, 35, 60, 50, 70, 55, 80, 65, 75];
  const h = 48, w = 120;
  const max = Math.max(...pts), min = Math.min(...pts);
  const scale = (v: number) => h - ((v - min) / (max - min)) * (h - 8) - 4;
  const path = pts.map((v, i) => `${i === 0 ? "M" : "L"}${(i / (pts.length - 1)) * w},${scale(v)}`).join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none">
      <defs>
        <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.18"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <path d={path + ` L${w},${h} L0,${h} Z`} fill="url(#sg)"/>
      <path d={path} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

/* ─── PÁGINA PRINCIPAL ─── */
export default function FarmaceuticoDashboardPage() {
  const { data, loading } = useDashboardKpis("farmaceutico");
  const [tabActivo, setTabActivo] = useState<"todos" | "criticos" | "vencer">("todos");

  const now  = new Date();
  const hora = now.getHours();
  const saludo = hora < 12 ? "Buenos días" : hora < 18 ? "Buenas tardes" : "Buenas noches";
  const nombreUsuario = "Roberto Huanca";

  const filasFiltradas = (() => {
    const todas = data?.tabla ?? [];
    if (tabActivo === "criticos") return todas.filter((f: any) => f.estado === "Critica");
    if (tabActivo === "vencer")   return todas.filter((f: any) => f.estado === "Alta");
    return todas;
  })();

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f8fafc",
      fontFamily: "Inter, system-ui, sans-serif",
      padding: "28px 32px",
    }}>

      {/* ── SALUDO ── */}
      <div style={{ marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <p style={{ fontSize: 13, color: "#94a3b8", margin: "0 0 4px" }}>
            {now.toLocaleDateString("es-PE", { weekday: "long", day: "2-digit", month: "long" })}
          </p>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: "#0f172a", margin: 0, letterSpacing: "-0.5px" }}>
            {saludo}, {nombreUsuario} 👋
          </h1>
          <p style={{ fontSize: 13, color: "#64748b", margin: "4px 0 0" }}>
            Aquí está el resumen de tu turno — actualizado ahora
          </p>
        </div>
        <Link href="/dashboard/inventario/movimiento">
          <button style={{
            height: 38, padding: "0 18px",
            background: "linear-gradient(135deg, #064e3b 0%, #065f46 100%)",
            color: "white", border: "none", borderRadius: 9,
            fontSize: 13, fontWeight: 600, cursor: "pointer",
            display: "flex", alignItems: "center", gap: 8,
            boxShadow: "0 2px 8px rgba(6,79,59,0.25)",
          }}>
            <IconArrowDown /> Registrar movimiento
          </button>
        </Link>
      </div>

      {/* ── LAYOUT DOS COLUMNAS ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 24, alignItems: "start" }}>

        {/* ── COLUMNA PRINCIPAL ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

          {/* KPI cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => <KpiSkeleton key={i} />)
            ) : (
              <>
                <KpiCard label="Stock crítico"  value={data?.kpis.stockCritico ?? 0} icon={<IconWarning />}  variant="alert"   sublabel="bajo mínimo" />
                <KpiCard label="Entradas hoy"   value={data?.kpis.entradasHoy  ?? 0} icon={<IconArrowDown />} variant="success" />
                <KpiCard label="Salidas hoy"    value={data?.kpis.salidasHoy   ?? 0} icon={<IconArrowUp />}  variant="default" />
                <KpiCard label="Por vencer"     value={data?.kpis.porVencer    ?? 0} icon={<IconClock />}   variant="warning" sublabel="próx. 30 días" />
              </>
            )}
          </div>

          {/* Tabla con tabs */}
          <div style={{
            background: "white", borderRadius: 14,
            border: "1px solid #e2e8f0",
            boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
            overflow: "hidden",
          }}>
            {/* header tabla */}
            <div style={{ padding: "18px 22px 0", borderBottom: "1px solid #f1f5f9" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div>
                  <h2 style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", margin: 0 }}>
                    Medicamentos con stock bajo
                  </h2>
                  <p style={{ fontSize: 12, color: "#94a3b8", margin: "3px 0 0" }}>
                    Requieren atención inmediata
                  </p>
                </div>
                <Link href="/dashboard/inventario" style={{
                  fontSize: 12, fontWeight: 600, color: "#065f46",
                  textDecoration: "none", background: "#f0fdf4",
                  border: "1px solid #bbf7d0", padding: "5px 12px",
                  borderRadius: 7, display: "flex", alignItems: "center", gap: 4,
                }}>
                  Ver inventario completo →
                </Link>
              </div>

              {/* tabs */}
              <div style={{ display: "flex", gap: 0 }}>
                {([
                  { key: "todos",    label: "Todos",           count: data?.tabla?.length ?? 0 },
                  { key: "criticos", label: "Críticos",        count: data?.tabla?.filter((f: any) => f.estado === "Critica").length ?? 0 },
                  { key: "vencer",   label: "Por vencer",      count: data?.tabla?.filter((f: any) => f.estado === "Alta").length ?? 0 },
                ] as const).map(t => (
                  <button
                    key={t.key}
                    onClick={() => setTabActivo(t.key)}
                    style={{
                      padding: "8px 16px", fontSize: 13, fontWeight: tabActivo === t.key ? 600 : 400,
                      color: tabActivo === t.key ? "#065f46" : "#64748b",
                      background: "transparent", border: "none",
                      borderBottom: tabActivo === t.key ? "2px solid #065f46" : "2px solid transparent",
                      cursor: "pointer", transition: "all 150ms ease",
                      display: "flex", alignItems: "center", gap: 7,
                    }}
                  >
                    {t.label}
                    <span style={{
                      fontSize: 11, fontWeight: 600, padding: "1px 7px", borderRadius: 20,
                      background: tabActivo === t.key ? "#dcfce7" : "#f1f5f9",
                      color:      tabActivo === t.key ? "#166534" : "#94a3b8",
                    }}>
                      {t.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* contenido tabla */}
            {loading ? (
              <TablaSkeleton rows={5} />
            ) : (
              <TablaReciente
                columnas={columnasTodos}
                filas={filasFiltradas}
                emptyMessage="Todos los medicamentos tienen stock suficiente ✓"
              />
            )}
          </div>
        </div>

        {/* ── SIDEBAR DERECHA ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Mini gráfico rendimiento */}
          <div style={{
            background: "white", borderRadius: 14,
            border: "1px solid #e2e8f0",
            boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
            padding: "18px 20px",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
              <div>
                <p style={{ fontSize: 11, color: "#94a3b8", margin: 0, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  Movimientos — últimos 7 días
                </p>
                <p style={{ fontSize: 22, fontWeight: 700, color: "#0f172a", margin: "4px 0 0" }}>
                  {((data?.kpis.entradasHoy ?? 0) + (data?.kpis.salidasHoy ?? 0)) * 7}
                </p>
              </div>
              <span style={{
                fontSize: 11, fontWeight: 600, color: "#16a34a",
                background: "#f0fdf4", border: "1px solid #bbf7d0",
                padding: "3px 8px", borderRadius: 20,
                display: "flex", alignItems: "center", gap: 4,
              }}>
                <IconTrendUp /> +12%
              </span>
            </div>
            <div style={{ marginTop: 8 }}>
              <Sparkline color="#065f46" />
            </div>
          </div>

          {/* Acciones rápidas */}
          <div style={{
            background: "white", borderRadius: 14,
            border: "1px solid #e2e8f0",
            boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
            overflow: "hidden",
          }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #f1f5f9" }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", margin: 0 }}>Acciones rápidas</h3>
            </div>
            <div style={{ padding: "8px 6px" }}>
              <AccionItem
                href="/dashboard/inventario/movimiento"
                icon={<IconArrowDown />}
                title="Registrar entrada"
                desc="Ingresa nuevo stock"
                iconBg="#f0fdf4" iconColor="#065f46"
              />
              <AccionItem
                href="/dashboard/inventario/movimiento"
                icon={<IconArrowUp />}
                title="Registrar salida"
                desc="Despacha medicamentos"
                iconBg="#fefce8" iconColor="#ca8a04"
              />
              <AccionItem
                href="/dashboard/inventario"
                icon={<IconBox />}
                title="Ver inventario"
                desc="Consulta stock completo"
                iconBg="#eff6ff" iconColor="#2563eb"
              />
              <AccionItem
                href="/dashboard/alertas"
                icon={<IconWarning />}
                title="Ver alertas"
                desc="Alertas críticas del sistema"
                iconBg="#fef2f2" iconColor="#dc2626"
              />
              <AccionItem
                href="/dashboard/prediccion"
                icon={<IconClipboard />}
                title="Predicción"
                desc="Forecast de demanda"
                iconBg="#f5f3ff" iconColor="#7c3aed"
              />
            </div>
          </div>

          {/* Resumen del día */}
          <div style={{
            background: "linear-gradient(135deg, #064e3b 0%, #065f46 50%, #047857 100%)",
            borderRadius: 14, padding: "20px",
            color: "white", position: "relative", overflow: "hidden",
          }}>
            <div style={{ position: "absolute", top: -20, right: -20, width: 90, height: 90, borderRadius: "50%", background: "rgba(255,255,255,0.07)" }} />
            <p style={{ fontSize: 11, color: "rgba(255,255,255,0.65)", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Resumen del día
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, position: "relative" }}>
              {[
                { label: "Entradas", value: data?.kpis.entradasHoy ?? 0, color: "#86efac" },
                { label: "Salidas",  value: data?.kpis.salidasHoy  ?? 0, color: "#fde68a" },
                { label: "Críticos", value: data?.kpis.stockCritico ?? 0, color: "#fca5a5" },
                { label: "Vencen",   value: data?.kpis.porVencer   ?? 0, color: "#c4b5fd" },
              ].map(it => (
                <div key={it.label}>
                  <p style={{ fontSize: 20, fontWeight: 700, color: it.color, margin: 0, lineHeight: 1 }}>{it.value}</p>
                  <p style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", margin: "3px 0 0" }}>{it.label}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .dash-grid { grid-template-columns: 1fr !important; }
          .kpi-grid  { grid-template-columns: repeat(2,1fr) !important; }
        }
      `}</style>
    </div>
  );
}

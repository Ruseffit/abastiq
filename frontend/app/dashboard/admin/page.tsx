"use client";

import { useEffect, useState } from "react";
import KpiCard from "@/components/dashboard/KpiCard";
import GraficoBarras from "@/components/dashboard/GraficoBarras";
import TablaReciente, { type TablaColumna } from "@/components/dashboard/TablaReciente";
import { KpiSkeleton, ChartSkeleton, TablaSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

const BACKEND = "http://localhost:8080";
const DONA_COLORS = ["#EF4444", "#F97316", "#EAB308", "#10B981"];

function IconPill() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" />
    </svg>
  );
}
function IconAlert() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  );
}
function IconClipboard() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  );
}
function IconUsers() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

const columnas: TablaColumna[] = [
  { key: "medicamento", header: "Medicamento" },
  {
    key: "severidad",
    header: "Severidad",
    badge: true,
    badgeMap: { Critica: "critica", Alta: "alta", Media: "media" },
  },
  { key: "fecha", header: "Fecha" },
];

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState({ totalMedicamentos: 0, alertasActivas: 0, pedidosPendientes: 0, usuariosSistema: 8 });
  const [donaData, setDonaData] = useState<{ name: string; value: number }[]>([]);
  const [barrasData, setBarrasData] = useState<{ labels: string[]; datasets: { label: string; data: number[] }[] } | null>(null);
  const [tabla, setTabla] = useState<Record<string, unknown>[]>([]);

  useEffect(() => {
    const token = sessionStorage.getItem("abastiq_at") ?? "";
    const headers = { Authorization: "Bearer " + token };

    Promise.all([
      fetch(BACKEND + "/api/alertas?size=100", { headers }).then(r => r.ok ? r.json() : null),
      fetch(BACKEND + "/api/pedidos?size=100", { headers }).then(r => r.ok ? r.json() : null),
      fetch(BACKEND + "/api/inventario?size=1", { headers }).then(r => r.ok ? r.json() : null),
      fetch(BACKEND + "/api/admin/usuarios?size=1", { headers }).then(r => r.ok ? r.json() : null),
    ]).then(([alertasJson, pedidosJson, inventarioJson, usuariosJson]) => {
      const alertas = alertasJson?.data?.content ?? [];
      const pedidos = pedidosJson?.data?.content ?? [];
      const totalMedicamentos = inventarioJson?.data?.totalElements ?? 0;

      const alertasActivas = alertas.filter((a: any) => a.estado === "activa").length;
      const pedidosPendientes = pedidos.filter((p: any) =>
        ["borrador", "confirmado", "en_transito", "enviado"].includes(p.estado)
      ).length;

      // Dona
      const tipoMap: Record<string, number> = {};
      for (const a of alertas) tipoMap[a.tipo] = (tipoMap[a.tipo] ?? 0) + 1;
      const dona = Object.entries(tipoMap).map(([tipo, val]) => ({
        name: tipo === "stock_critico" ? "Stock critico"
          : tipo === "vencimiento" ? "Vencimiento"
          : tipo === "desabastecimiento" ? "Desabastecimiento"
          : "Pedido retrasado",
        value: val,
      }));

      // Barras
      const estadoMap: Record<string, number> = {};
      for (const p of pedidos) estadoMap[p.estado] = (estadoMap[p.estado] ?? 0) + 1;
      const labels = Object.keys(estadoMap).map(e =>
        e === "borrador" ? "Borrador"
        : e === "confirmado" ? "Confirmado"
        : e === "en_transito" ? "En transito"
        : e === "entregado" ? "Entregado"
        : e === "cancelado" ? "Cancelado"
        : e
      );

      // Tabla
      const filas = alertas
        .filter((a: any) => a.severidad === "critica" && a.estado === "activa")
        .slice(0, 5)
        .map((a: any) => ({
          medicamento: a.medicamentoId ?? "-",
          severidad: "Critica",
          fecha: a.fechaGeneracion ? new Date(a.fechaGeneracion).toLocaleString("es-PE") : "-",
        }));

      const totalUsuarios = usuariosJson?.data?.totalElements ?? usuariosJson?.data?.length ?? 8;
      setKpis({ totalMedicamentos, alertasActivas, pedidosPendientes, usuariosSistema: totalUsuarios });
      setDonaData(dona);
      setBarrasData({ labels, datasets: [{ label: "Pedidos", data: Object.values(estadoMap) }] });
      setTabla(filas);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 space-y-6 max-w-screen-xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard Admin</h1>
        <p className="text-sm text-gray-500 mt-0.5">Informacion centralizada para decisiones oportunas</p>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <KpiSkeleton key={i} />)
        ) : (
          <>
            <KpiCard label="Total medicamentos"   value={kpis.totalMedicamentos}  icon={<IconPill />}      variant="default" />
            <KpiCard label="Alertas activas"      value={kpis.alertasActivas}     icon={<IconAlert />}     variant="alert" />
            <KpiCard label="Pedidos pendientes"   value={kpis.pedidosPendientes}  icon={<IconClipboard />} variant="warning" />
            <KpiCard label="Usuarios del sistema" value={kpis.usuariosSistema}    icon={<IconUsers />}     variant="success" />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Pedidos por estado</h2>
          {loading ? <ChartSkeleton height={260} /> : barrasData ? (
            <GraficoBarras labels={barrasData.labels} datasets={barrasData.datasets} altura={260} />
          ) : (
            <p className="text-sm text-gray-400 py-16 text-center">Sin datos</p>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Alertas por tipo</h2>
          {loading ? <ChartSkeleton height={260} /> : donaData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={donaData} cx="50%" cy="50%" innerRadius={70} outerRadius={110} paddingAngle={3} dataKey="value">
                  {donaData.map((_, i) => <Cell key={i} fill={DONA_COLORS[i % DONA_COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-gray-400 py-16 text-center">Sin datos de alertas</p>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-700">Alertas criticas activas</h2>
          <a href="/dashboard/alertas" className="text-xs text-[#0F6E56] font-medium hover:underline">Ver todas</a>
        </div>
        {loading ? <TablaSkeleton rows={5} /> : (
          <TablaReciente columnas={columnas} filas={tabla} emptyMessage="No hay alertas criticas" />
        )}
      </div>
    </div>
  );
}
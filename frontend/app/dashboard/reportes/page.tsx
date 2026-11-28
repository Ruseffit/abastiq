'use client';

import React, { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  BarChart as RBarChart, Bar,
} from 'recharts';

type TipoReporte = 'inventario' | 'demanda' | 'pedidos' | 'alertas';

const REPORTES: { value: TipoReporte; label: string; icon: string; desc: string }[] = [
  { value: 'inventario', label: 'Inventario General',     icon: '📦', desc: 'Stock y medicamentos' },
  { value: 'demanda',    label: 'Prediccion de Demanda',  icon: '📈', desc: 'Consumo historico' },
  { value: 'pedidos',    label: 'Pedidos y Suministro',   icon: '🛒', desc: 'Estado de pedidos' },
  { value: 'alertas',    label: 'Alertas y Criticidad',   icon: '🔔', desc: 'Alertas del sistema' },
];

async function fetchReporte(tipo: TipoReporte, params: Record<string, string>) {
  const qs = new URLSearchParams(params).toString();
  const res = await api.get(`/reportes/${tipo}?${qs}`);
  return res.data?.data ?? res.data;
}

function toCSV(rows: Record<string, unknown>[], cols: string[]): string {
  const escape = (v: unknown) => {
    const s = String(v ?? '');
    return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [cols.join(','), ...rows.map(r => cols.map(c => escape(r[c] ?? r[Object.keys(r).find(k => k.toLowerCase() === c.toLowerCase()) ?? ''])).join(','))].join('\n');
}
function downloadCSV(content: string, filename: string) {
  const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
function downloadExcel(rows: Record<string, unknown>[], cols: string[], filename: string) {
  const tsv = [cols.join('\t'), ...rows.map(r => cols.map(c => String(r[c] ?? r[Object.keys(r).find(k => k.toLowerCase() === c.toLowerCase()) ?? ''] ?? '')).join('\t'))].join('\n');
  const blob = new Blob(['\uFEFF' + tsv], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
function getExportData(reporte: TipoReporte, data: Record<string, unknown>) {
  const detalle = (data.detalle as Record<string, unknown>[]) ?? [];
  switch (reporte) {
    case 'inventario': return { rows: detalle, cols: ['id','nombre','grupoTerapeutico','stockActual','stockMinimo','estado','valorInventario'] };
    case 'pedidos':    return { rows: detalle, cols: ['id','estado','fechaPedido','total','proveedor'] };
    case 'alertas':    return { rows: detalle, cols: ['id','tipo','severidad','descripcion','atendida'] };
    case 'demanda':    return { rows: detalle, cols: ['id','medicamentoId','tipo','cantidad','fecha'] };
  }
}

const COLORS_ESTADO = { DISPONIBLE: '#0F6E56', CRITICO: '#dc2626', DESCONOCIDO: '#9ca3af' };
const COLORS_PIE = ['#0F6E56', '#dc2626', '#9ca3af', '#2563eb', '#f59e0b', '#7c3aed'];

function StatCard({ label, value, color = '#111827', sub, icon }: { label: string; value: string | number; color?: string; sub?: string; icon?: string }) {
  return (
    <div style={{
      background: 'white', borderRadius: 16, padding: '20px 24px', flex: 1, minWidth: 150,
      boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #f0fdf4',
    }}>
      {icon && <span style={{ fontSize: 22, marginBottom: 8, display: 'block' }}>{icon}</span>}
      <p style={{ fontSize: 12, color: '#6b7280', marginBottom: 6, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</p>
      <p style={{ fontSize: 28, fontWeight: 800, color, lineHeight: 1 }}>{value}</p>
      {sub && <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 4 }}>{sub}</p>}
    </div>
  );
}

function Tabla({ columnas, filas }: { columnas: string[]; filas: Record<string, unknown>[] }) {
  if (!filas.length) return <p style={{ color: '#6b7280', fontSize: 13, padding: '16px 0' }}>Sin registros</p>;
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ background: '#f0fdf4' }}>
            {columnas.map(c => (
              <th key={c} style={{ padding: '10px 14px', textAlign: 'left', color: '#0F6E56', fontWeight: 700, borderBottom: '2px solid #dcfce7' }}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.slice(0, 20).map((fila, i) => (
            <tr key={i} style={{ borderBottom: '1px solid #f9fafb', background: i % 2 === 0 ? 'white' : '#fafffe' }}>
              {columnas.map(c => {
                const key = c.toLowerCase().replace(/ /g, '');
                const val = fila[key] ?? fila[Object.keys(fila).find(k => k.toLowerCase() === key) ?? ''] ?? '-';
                return (
                  <td key={c} style={{ padding: '9px 14px', color: '#1f2937' }}>
                    {c === 'Estado' ? (
                      <span style={{
                        padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                        background: String(val) === 'DISPONIBLE' ? '#dcfce7' : String(val) === 'CRITICO' ? '#fee2e2' : '#fef9c3',
                        color: String(val) === 'DISPONIBLE' ? '#0F6E56' : String(val) === 'CRITICO' ? '#dc2626' : '#854d0e',
                      }}>{String(val)}</span>
                    ) : String(val ?? '-')}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Card({ title, children, accent }: { title: string; children: React.ReactNode; accent?: string }) {
  return (
    <div style={{ background: 'white', borderRadius: 16, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #f3f4f6' }}>
      <p style={{ fontSize: 14, fontWeight: 700, color: accent ?? '#111827', marginBottom: 16 }}>{title}</p>
      {children}
    </div>
  );
}

function VistaInventario({ data }: { data: Record<string, unknown> }) {
  const conteo = (data.conteoEstado as Record<string, number>) ?? {};
  const detalle = (data.detalle as Record<string, unknown>[]) ?? [];
  const stockPorGrupo = (data.stockPorGrupo as Record<string, number>) ?? {};
  const total = (data.totalMedicamentos as number) ?? 0;
  const pct = (n: number) => total ? Math.round((n / total) * 100) : 0;
  const pieData = Object.entries(conteo).map(([name, value]) => ({ name, value }));
  const barData = Object.entries(stockPorGrupo).map(([name, value]) => ({ name: name.length > 14 ? name.slice(0,14)+'…' : name, value }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
        <StatCard label="Total medicamentos" value={total} icon="💊" />
        <StatCard label="Disponibles" value={conteo.DISPONIBLE ?? 0} color="#0F6E56" sub={`${pct(conteo.DISPONIBLE ?? 0)}% del total`} icon="✅" />
        <StatCard label="Criticos" value={conteo.CRITICO ?? 0} color="#dc2626" sub={`${pct(conteo.CRITICO ?? 0)}% del total`} icon="⚠️" />
        <StatCard label="Valor total inventario" value={`S/ ${Number(data.valorTotalInventario ?? 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`} color="#2563eb" icon="💰" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card title="Estado del inventario" accent="#0F6E56">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart margin={{ top: 16, right: 24, bottom: 16, left: 24 }}>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                {pieData.map((entry) => <Cell key={entry.name} fill={COLORS_ESTADO[entry.name as keyof typeof COLORS_ESTADO] ?? '#6b7280'} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Stock por grupo terapeutico" accent="#0F6E56">
          <ResponsiveContainer width="100%" height={240}>
            <RBarChart data={barData} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0fdf4" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={90} />
              <Tooltip />
              <Bar dataKey="value" fill="#0F6E56" radius={[0,6,6,0]} />
            </RBarChart>
          </ResponsiveContainer>
        </Card>
      </div>
      <Card title="Detalle de medicamentos" accent="#0F6E56">
        <Tabla columnas={['ID','Nombre','GrupoTerapeutico','StockActual','StockMinimo','Estado','ValorInventario']}
          filas={detalle.map(d => ({ id: d.id, nombre: d.nombre, grupoterapeutico: d.grupoTerapeutico, stockactual: d.stockActual, stockminimo: d.stockMinimo, estado: d.estado, valorinventario: d.valorInventario ? `S/ ${Number(d.valorInventario).toFixed(2)}` : '-' }))} />
      </Card>
    </div>
  );
}

function VistaPedidos({ data }: { data: Record<string, unknown> }) {
  const conteo = (data.conteoEstado as Record<string, number>) ?? {};
  const detalle = (data.detalle as Record<string, unknown>[]) ?? [];
  const pieData = Object.entries(conteo).map(([name, value]) => ({ name, value }));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
        <StatCard label="Total pedidos" value={String(data.totalPedidos ?? 0)} icon="🛒" />
        <StatCard label="Monto total" value={`S/ ${Number(data.montoTotal ?? 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`} color="#2563eb" icon="💰" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card title="Estado de pedidos" accent="#0F6E56">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart margin={{ top: 16, right: 24, bottom: 16, left: 24 }}>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS_PIE[i % COLORS_PIE.length]} />)}
              </Pie>
              <Tooltip /><Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Pedidos por estado" accent="#0F6E56">
          <ResponsiveContainer width="100%" height={240}>
            <RBarChart data={pieData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" radius={[6,6,0,0]}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS_PIE[i % COLORS_PIE.length]} />)}
              </Bar>
            </RBarChart>
          </ResponsiveContainer>
        </Card>
      </div>
      <Card title="Detalle de pedidos" accent="#0F6E56">
        <Tabla columnas={['ID','Estado','FechaPedido','Total','Proveedor']}
          filas={detalle.map(d => ({ id: d.id, estado: d.estado, fechapedido: d.fechaPedido ? String(d.fechaPedido).slice(0,10) : '-', total: d.total ? `S/ ${Number(d.total).toFixed(2)}` : '-', proveedor: d.proveedor }))} />
      </Card>
    </div>
  );
}

function VistaAlertas({ data }: { data: Record<string, unknown> }) {
  const detalle = (data.detalle as Record<string, unknown>[]) ?? [];
  const sevData = Object.entries((data.porSeveridad as Record<string, number>) ?? {}).map(([name, value]) => ({ name, value }));
  const tipoData = Object.entries((data.porTipo as Record<string, number>) ?? {}).map(([name, value]) => ({ name, value }));
  const SEV_COLORS: Record<string, string> = { alta: '#dc2626', media: '#f59e0b', baja: '#0F6E56', critica: '#7c3aed' };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
        <StatCard label="Total alertas" value={String(data.totalAlertas ?? 0)} icon="🔔" />
        <StatCard label="Activas" value={String(data.activas ?? 0)} color="#dc2626" icon="🔴" />
        <StatCard label="Atendidas" value={String(data.atendidas ?? 0)} color="#0F6E56" icon="✅" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card title="Por severidad" accent="#0F6E56">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart margin={{ top: 16, right: 24, bottom: 16, left: 24 }}>
              <Pie data={sevData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                {sevData.map((entry) => <Cell key={entry.name} fill={SEV_COLORS[entry.name] ?? '#6b7280'} />)}
              </Pie>
              <Tooltip /><Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Por tipo" accent="#0F6E56">
          <ResponsiveContainer width="100%" height={240}>
            <RBarChart data={tipoData} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0fdf4" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={110} />
              <Tooltip />
              <Bar dataKey="value" fill="#f59e0b" radius={[0,6,6,0]} />
            </RBarChart>
          </ResponsiveContainer>
        </Card>
      </div>
      <Card title="Detalle de alertas" accent="#0F6E56">
        <Tabla columnas={['ID','Tipo','Severidad','Descripcion','Atendida']}
          filas={detalle.map(d => ({ id: d.id, tipo: d.tipo, severidad: d.severidad, descripcion: d.descripcion, atendida: d.atendida ? 'Si' : 'No' }))} />
      </Card>
    </div>
  );
}

function VistaDemanda({ data }: { data: Record<string, unknown> }) {
  const demanda = (data.demandaPorMedicamento as Record<string, number>) ?? {};
  const detalle = (data.detalle as Record<string, unknown>[]) ?? [];
  const barData = Object.entries(demanda).slice(0,10).map(([name, value]) => ({ name: name.length > 16 ? name.slice(0,16)+'…' : name, value }));
  const lineData = detalle.filter(d => d.fecha).reduce((acc: Record<string, number>, d) => {
    const mes = String(d.fecha).slice(0, 7);
    acc[mes] = (acc[mes] ?? 0) + (Number(d.cantidad) || 0);
    return acc;
  }, {});
  const lineChartData = Object.entries(lineData).sort().map(([mes, total]) => ({ mes, total }));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
        <StatCard label="Total movimientos" value={String(data.totalMovimientos ?? 0)} icon="📊" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card title="Top 10 medicamentos por demanda" accent="#0F6E56">
          <ResponsiveContainer width="100%" height={260}>
            <RBarChart data={barData} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0fdf4" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={110} />
              <Tooltip />
              <Bar dataKey="value" fill="#7c3aed" radius={[0,6,6,0]} />
            </RBarChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Movimientos por mes" accent="#0F6E56">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={lineChartData} margin={{ left: 0, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
              <XAxis dataKey="mes" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="total" stroke="#0F6E56" strokeWidth={2.5} dot={{ r: 4, fill: '#0F6E56' }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
      <Card title="Movimientos de stock" accent="#0F6E56">
        <Tabla columnas={['ID','MedicamentoId','Tipo','Cantidad','Fecha']}
          filas={detalle.map(d => ({ id: d.id, medicamentoid: d.medicamentoId, tipo: d.tipo, cantidad: d.cantidad, fecha: d.fecha ? String(d.fecha).slice(0,10) : '-' }))} />
      </Card>
    </div>
  );
}

export default function ReportesPage() {
  const [reporte, setReporte] = useState<TipoReporte>('inventario');
  const [fechaInicio, setFI]  = useState('2023-01-01');
  const [fechaFin, setFF]     = useState('2023-12-31');
  const [data, setData]       = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true); setError(null); setData(null);
    try { setData(await fetchReporte(reporte, { fechaInicio, fechaFin })); }
    catch (e: unknown) { setError(e instanceof Error ? e.message : String(e)); }
    finally { setLoading(false); }
  }, [reporte, fechaInicio, fechaFin]);

  useEffect(() => { cargar(); }, [cargar]);

  const { rows, cols } = data ? getExportData(reporte, data) : { rows: [], cols: [] };
  const filename = `abastiq_${reporte}_${fechaInicio}_${fechaFin}`;
  const now = new Date();

  return (
    <div style={{ padding: '32px', fontFamily: 'var(--font-sans)', maxWidth: 1200, margin: '0 auto' }}>

      {/* HEADER */}
      <div style={{
        background: 'linear-gradient(135deg, #0F6E56 0%, #1a9e7a 60%, #22c997 100%)',
        borderRadius: 20, padding: '28px 36px', marginBottom: 28, color: 'white',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', right: -30, top: -30, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
        <div style={{ position: 'absolute', right: 100, bottom: -40, width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ position: 'relative' }}>
          <h1 style={{ fontSize: 26, fontWeight: 800, margin: '0 0 6px' }}>Reportes</h1>
          <p style={{ fontSize: 13, opacity: 0.8, margin: 0 }}>Analisis y estadisticas del sistema de abastecimiento</p>
        </div>
        <div style={{ position: 'relative', background: 'rgba(255,255,255,0.15)', borderRadius: 12, padding: '12px 20px', backdropFilter: 'blur(8px)', textAlign: 'center' }}>
          <p style={{ fontSize: 11, opacity: 0.8, margin: '0 0 2px' }}>Ultima actualizacion</p>
          <p style={{ fontSize: 14, fontWeight: 700, margin: 0 }}>
            {now.toLocaleString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
      </div>

      {/* TABS DE REPORTE */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        {REPORTES.map(r => (
          <button key={r.value} onClick={() => setReporte(r.value)} style={{
            background: reporte === r.value ? '#0F6E56' : 'white',
            color: reporte === r.value ? 'white' : '#374151',
            border: reporte === r.value ? '2px solid #0F6E56' : '1px solid #e5e7eb',
            borderRadius: 14, padding: '14px 16px', cursor: 'pointer', textAlign: 'left',
            transition: 'all 0.2s', boxShadow: reporte === r.value ? '0 4px 12px rgba(15,110,86,0.25)' : '0 1px 3px rgba(0,0,0,0.05)',
          }}>
            <div style={{ fontSize: 22, marginBottom: 6 }}>{r.icon}</div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>{r.label}</div>
            <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>{r.desc}</div>
          </button>
        ))}
      </div>

      {/* FILTROS */}
      <div style={{
        background: 'white', borderRadius: 14, padding: '16px 20px', marginBottom: 24,
        display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap',
        boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #f3f4f6',
      }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>📅 Periodo:</span>
        <input type="date" value={fechaInicio} onChange={e => setFI(e.target.value)} style={inputStyle} />
        <span style={{ color: '#9ca3af', fontSize: 13 }}>hasta</span>
        <input type="date" value={fechaFin} onChange={e => setFF(e.target.value)} style={inputStyle} />
        <button onClick={cargar} style={{
          height: 38, padding: '0 20px', border: 'none', borderRadius: 8,
          fontSize: 13, fontWeight: 700, background: '#0F6E56', color: 'white', cursor: 'pointer',
          boxShadow: '0 2px 8px rgba(15,110,86,0.3)',
        }}>Actualizar</button>
        {rows.length > 0 && (
          <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
            <button onClick={() => downloadCSV(toCSV(rows, cols), `${filename}.csv`)} style={{ height: 38, padding: '0 14px', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, background: '#0F6E56', color: 'white', cursor: 'pointer' }}>⬇ CSV</button>
            <button onClick={() => downloadExcel(rows, cols, `${filename}.csv`)} style={{ height: 38, padding: '0 14px', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, background: '#2563eb', color: 'white', cursor: 'pointer' }}>⬇ Excel</button>
          </div>
        )}
      </div>

      {/* CONTENIDO */}
      {loading && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 0', color: '#6b7280', fontSize: 15, gap: 12 }}>
          <span style={{ fontSize: 24 }}>⏳</span> Cargando datos...
        </div>
      )}
      {error && (
        <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 12, padding: '14px 18px', color: '#dc2626', fontSize: 13 }}>
          ❌ Error: {error}
        </div>
      )}
      {!loading && !error && data && (
        <>
          {reporte === 'inventario' && <VistaInventario data={data} />}
          {reporte === 'pedidos'    && <VistaPedidos data={data} />}
          {reporte === 'alertas'    && <VistaAlertas data={data} />}
          {reporte === 'demanda'    && <VistaDemanda data={data} />}
        </>
      )}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  height: 38, padding: '0 12px', border: '1px solid #d1d5db',
  borderRadius: 8, fontSize: 13, background: 'white', outline: 'none',
};
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  BarChart as RBarChart, Bar,
} from 'recharts';

type TipoReporte = 'inventario' | 'demanda' | 'pedidos' | 'alertas';

const REPORTES: { value: TipoReporte; label: string }[] = [
  { value: 'inventario', label: 'Inventario General' },
  { value: 'demanda',    label: 'Prediccion de Demanda' },
  { value: 'pedidos',    label: 'Pedidos y Suministro' },
  { value: 'alertas',   label: 'Alertas y Criticidad' },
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

function ExportButtons({ reporte, data, fechaInicio, fechaFin }: { reporte: TipoReporte; data: Record<string, unknown>; fechaInicio: string; fechaFin: string }) {
  const { rows, cols } = getExportData(reporte, data);
  const filename = `abastiq_${reporte}_${fechaInicio}_${fechaFin}`;
  if (!rows.length) return null;
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <button onClick={() => downloadCSV(toCSV(rows, cols), `${filename}.csv`)} style={exportBtn('#16a34a')}>CSV</button>
      <button onClick={() => downloadExcel(rows, cols, `${filename}.csv`)} style={exportBtn('#2563eb')}>Excel</button>
    </div>
  );
}

function exportBtn(bg: string): React.CSSProperties {
  return { height: 38, padding: '0 14px', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, background: bg, color: 'white', cursor: 'pointer' };
}

const COLORS_ESTADO = { DISPONIBLE: '#16a34a', CRITICO: '#dc2626', DESCONOCIDO: '#9ca3af' };
const COLORS_PIE = ['#16a34a', '#dc2626', '#9ca3af', '#2563eb', '#f59e0b', '#7c3aed'];

function StatCard({ label, value, color = '#111827', sub }: { label: string; value: string | number; color?: string; sub?: string }) {
  return (
    <div style={{ background: 'white', border: '0.5px solid #e5e7eb', borderRadius: 12, padding: '16px 20px', flex: 1, minWidth: 140 }}>
      <p style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>{label}</p>
      <p style={{ fontSize: 24, fontWeight: 700, color }}>{value}</p>
      {sub && <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>{sub}</p>}
    </div>
  );
}

function Tabla({ columnas, filas }: { columnas: string[]; filas: Record<string, unknown>[] }) {
  if (!filas.length) return <p style={{ color: '#6b7280', fontSize: 13 }}>Sin registros</p>;
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ background: '#f9fafb' }}>
            {columnas.map(c => <th key={c} style={{ padding: '8px 12px', textAlign: 'left', color: '#374151', fontWeight: 600, borderBottom: '1px solid #e5e7eb' }}>{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {filas.slice(0, 20).map((fila, i) => (
            <tr key={i} style={{ borderBottom: '0.5px solid #f3f4f6' }}>
              {columnas.map(c => {
                const key = c.toLowerCase().replace(/ /g, '');
                const val = fila[key] ?? fila[Object.keys(fila).find(k => k.toLowerCase() === key) ?? ''] ?? '-';
                return (
                  <td key={c} style={{ padding: '7px 12px', color: '#1f2937' }}>
                    {c === 'Estado' ? (
                      <span style={{ padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                        background: String(val) === 'DISPONIBLE' ? '#dcfce7' : String(val) === 'CRITICO' ? '#fee2e2' : '#fef9c3',
                        color: String(val) === 'DISPONIBLE' ? '#16a34a' : String(val) === 'CRITICO' ? '#dc2626' : '#854d0e'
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

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: 'white', border: '0.5px solid #e5e7eb', borderRadius: 12, padding: 20 }}>
      <p style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 16 }}>{title}</p>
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <StatCard label="Total medicamentos" value={total} />
        <StatCard label="Disponibles" value={conteo.DISPONIBLE ?? 0} color="#16a34a" sub={`${pct(conteo.DISPONIBLE ?? 0)}% del total`} />
        <StatCard label="Criticos" value={conteo.CRITICO ?? 0} color="#dc2626" sub={`${pct(conteo.CRITICO ?? 0)}% del total`} />
        <StatCard label="Desconocidos" value={conteo.DESCONOCIDO ?? 0} color="#6b7280" sub={`${pct(conteo.DESCONOCIDO ?? 0)}% del total`} />
        <StatCard label="Valor total inventario" value={`S/ ${Number(data.valorTotalInventario ?? 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`} color="#2563eb" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card title="Estado del inventario (dona)">
          <ResponsiveContainer width="100%" height={260}><PieChart margin={{ top: 16, right: 24, bottom: 16, left: 24 }}>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={48} outerRadius={72} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                {pieData.map((entry) => (
                  <Cell key={entry.name} fill={COLORS_ESTADO[entry.name as keyof typeof COLORS_ESTADO] ?? '#6b7280'} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Stock por grupo terapeutico">
          <ResponsiveContainer width="100%" height={220}>
            <RBarChart data={barData} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={90} />
              <Tooltip />
              <Bar dataKey="value" fill="#16a34a" radius={[0,4,4,0]} />
            </RBarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card title="Detalle de medicamentos">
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <StatCard label="Total pedidos" value={String(data.totalPedidos ?? 0)} />
        <StatCard label="Monto total" value={`S/ ${Number(data.montoTotal ?? 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`} color="#2563eb" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card title="Estado de pedidos (dona)">
          <ResponsiveContainer width="100%" height={260}><PieChart margin={{ top: 16, right: 24, bottom: 16, left: 24 }}>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={48} outerRadius={72} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS_PIE[i % COLORS_PIE.length]} />)}
              </Pie>
              <Tooltip /><Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Pedidos por estado">
          <ResponsiveContainer width="100%" height={220}>
            <RBarChart data={pieData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" radius={[4,4,0,0]}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS_PIE[i % COLORS_PIE.length]} />)}
              </Bar>
            </RBarChart>
          </ResponsiveContainer>
        </Card>
      </div>
      <Card title="Detalle de pedidos">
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
  const SEV_COLORS: Record<string, string> = { alta: '#dc2626', media: '#f59e0b', baja: '#16a34a', critica: '#7c3aed' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <StatCard label="Total alertas" value={String(data.totalAlertas ?? 0)} />
        <StatCard label="Activas" value={String(data.activas ?? 0)} color="#dc2626" />
        <StatCard label="Atendidas" value={String(data.atendidas ?? 0)} color="#16a34a" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card title="Por severidad (dona)">
          <ResponsiveContainer width="100%" height={260}><PieChart margin={{ top: 16, right: 24, bottom: 16, left: 24 }}>
              <Pie data={sevData} cx="50%" cy="50%" innerRadius={48} outerRadius={72} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                {sevData.map((entry) => <Cell key={entry.name} fill={SEV_COLORS[entry.name] ?? '#6b7280'} />)}
              </Pie>
              <Tooltip /><Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Por tipo">
          <ResponsiveContainer width="100%" height={220}>
            <RBarChart data={tipoData} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={110} />
              <Tooltip />
              <Bar dataKey="value" fill="#f59e0b" radius={[0,4,4,0]} />
            </RBarChart>
          </ResponsiveContainer>
        </Card>
      </div>
      <Card title="Detalle de alertas">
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

  const lineData = detalle
    .filter(d => d.fecha)
    .reduce((acc: Record<string, number>, d) => {
      const mes = String(d.fecha).slice(0, 7);
      acc[mes] = (acc[mes] ?? 0) + (Number(d.cantidad) || 0);
      return acc;
    }, {});
  const lineChartData = Object.entries(lineData).sort().map(([mes, total]) => ({ mes, total }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <StatCard label="Total movimientos" value={String(data.totalMovimientos ?? 0)} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card title="Top 10 medicamentos por demanda">
          <ResponsiveContainer width="100%" height={260}>
            <RBarChart data={barData} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={110} />
              <Tooltip />
              <Bar dataKey="value" fill="#7c3aed" radius={[0,4,4,0]} />
            </RBarChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Movimientos por mes">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={lineChartData} margin={{ left: 0, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="mes" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="total" stroke="#7c3aed" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
      <Card title="Movimientos de stock">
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

  return (
    <div style={{ padding: '32px', fontFamily: 'var(--font-sans)', minHeight: 'calc(100vh - 72px)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', alignItems: 'center', flexWrap: 'wrap' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--color-neutral-900)', marginRight: '8px' }}>Reportes</h1>
        <select value={reporte} onChange={e => setReporte(e.target.value as TipoReporte)} style={controlStyle}>
          {REPORTES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
        <input type="date" value={fechaInicio} onChange={e => setFI(e.target.value)} style={controlStyle} />
        <span style={{ color: '#9ca3af', fontSize: 13 }}>-</span>
        <input type="date" value={fechaFin} onChange={e => setFF(e.target.value)} style={controlStyle} />
        <button onClick={cargar} style={{ ...controlStyle, background: '#16a34a', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 600 }}>Actualizar</button>
        {data && <ExportButtons reporte={reporte} data={data} fechaInicio={fechaInicio} fechaFin={fechaFin} />}
      </div>
      {loading && <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6b7280', fontSize: 15 }}>Cargando datos...</div>}
      {error && <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 8, padding: '12px 16px', color: '#dc2626', fontSize: 13 }}>Error: {error}</div>}
      {!loading && !error && data && (
        <>
          {reporte === 'inventario' && <VistaInventario data={data} />}
          {reporte === 'pedidos'    && <VistaPedidos data={data} />}
          {reporte === 'alertas'    && <VistaAlertas data={data} />}
          {reporte === 'demanda'    && <VistaDemanda data={data} />}
        </>
      )}
      <div style={{ marginTop: 24, fontSize: 12, color: '#9ca3af' }}>
        Ultima actualizacion: {new Date().toLocaleString('es-PE', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
      </div>
    </div>
  );
}

const controlStyle: React.CSSProperties = {
  height: '38px', padding: '0 12px', border: '0.5px solid #d1d5db',
  borderRadius: '8px', fontSize: '13px', background: 'white', outline: 'none',
};
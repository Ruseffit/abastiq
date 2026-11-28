'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Badge } from '@/components/ui/Badge';
import api from '@/lib/api';

type EstadoFinal = 'ENTREGADO' | 'CANCELADO';

interface PedidoHistorial {
  id: number; codigo: string; proveedor: string;
  fecha: string; totalMedicamentos: number;
  montoTotal: number; estadoFinal: EstadoFinal; responsable: string;
  mes: string;
}

const MOCK: PedidoHistorial[] = [
  { id: 5,  codigo: 'P-77125', proveedor: 'MedSupply Pharma',  fecha: '2023-10-25', totalMedicamentos: 4,  montoTotal: 850.00, estadoFinal: 'ENTREGADO', responsable: 'Lic. Elena Ruiz',   mes: 'Oct' },
  { id: 8,  codigo: 'P-77100', proveedor: 'FarmaDistrib S.A.', fecha: '2023-10-10', totalMedicamentos: 2,  montoTotal: 320.50, estadoFinal: 'ENTREGADO', responsable: 'Dr. Carlos López',  mes: 'Oct' },
  { id: 12, codigo: 'P-77090', proveedor: 'HealthCorp Peru',   fecha: '2023-09-28', totalMedicamentos: 6,  montoTotal: 1200.00,estadoFinal: 'ENTREGADO', responsable: 'Lic. Ana García',   mes: 'Sep' },
  { id: 15, codigo: 'P-77082', proveedor: 'BioFarma S.A.C.',  fecha: '2023-09-15', totalMedicamentos: 1,  montoTotal: 180.00, estadoFinal: 'CANCELADO', responsable: 'Lic. Elena Ruiz',   mes: 'Sep' },
  { id: 20, codigo: 'P-77070', proveedor: 'MedSupply Pharma',  fecha: '2023-08-30', totalMedicamentos: 8,  montoTotal: 2100.00,estadoFinal: 'ENTREGADO', responsable: 'Lic. Ana García',   mes: 'Ago' },
];

const MESES_DATA = [
  { mes: 'Ene', valor: 8 }, { mes: 'Feb', valor: 12 }, { mes: 'Mar', valor: 10 },
  { mes: 'Abr', valor: 15 }, { mes: 'May', valor: 11 }, { mes: 'Jun', valor: 14 },
  { mes: 'Jul', valor: 18 }, { mes: 'Ago', valor: 20 }, { mes: 'Sep', valor: 16 },
  { mes: 'Oct', valor: 22 }, { mes: 'Nov', valor: 9  }, { mes: 'Dic', valor: 5  },
];

export default function HistorialPedidosPage() {
  const canvasRef               = useRef<HTMLCanvasElement>(null);
  const [data, setData]         = useState<PedidoHistorial[]>(MOCK);
  const [estadoFiltro, setEst]  = useState('');
  const [provFiltro, setProv]   = useState('');
  const [loading, setLoading]   = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get('/pedidos/historial', { params: { estado: estadoFiltro || undefined, proveedor: provFiltro || undefined } })
      .then(r => setData(r.data.content ?? []))
      .catch(() => setData(MOCK.filter(p =>
        (!estadoFiltro || p.estadoFinal === estadoFiltro) &&
        (!provFiltro   || p.proveedor.toLowerCase().includes(provFiltro.toLowerCase()))
      )))
      .finally(() => setLoading(false));
  }, [estadoFiltro, provFiltro]);

  // Gráfico barras pedidos por mes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width, H = canvas.height;
    const pad = { top: 16, right: 16, bottom: 32, left: 36 };
    const W2 = W - pad.left - pad.right;
    const H2 = H - pad.top  - pad.bottom;
    const maxV = Math.max(...MESES_DATA.map(m => m.valor)) * 1.2;
    const barW = (W2 / MESES_DATA.length) * 0.6;
    const gap  = (W2 / MESES_DATA.length) * 0.4;

    ctx.clearRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = '#f0f0f0'; ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (H2 / 4) * i;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(pad.left + W2, y); ctx.stroke();
    }

    MESES_DATA.forEach((m, i) => {
      const x    = pad.left + i * (barW + gap) + gap / 2;
      const barH = (m.valor / maxV) * H2;
      const y    = pad.top + H2 - barH;

      // Barra con color actual vs pasado
      const isCurrent = i === 9; // Octubre
      ctx.fillStyle = isCurrent ? '#0F6E56' : '#c8dfd9';
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, 4);
      ctx.fill();

      // Valor encima
      if (m.valor > 0) {
        ctx.fillStyle = '#3D3D3D'; ctx.font = '11px Inter, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(String(m.valor), x + barW / 2, y - 4);
      }

      // Mes
      ctx.fillStyle = '#888780'; ctx.font = '11px Inter, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(m.mes, x + barW / 2, H - 8);
    });
  }, []);

  const handleExport = () => {
    const csv = ['Código,Proveedor,Fecha,Medicamentos,Monto,Estado,Responsable',
      ...data.map(p => `${p.codigo},${p.proveedor},${p.fecha},${p.totalMedicamentos},${p.montoTotal},${p.estadoFinal},${p.responsable}`)
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = 'historial_pedidos.csv'; a.click();
  };

  return (
    <div style={{ padding: '32px', fontFamily: 'var(--font-sans)' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-neutral-900)', marginBottom: '24px' }}>
        Historial de Pedidos
      </h1>

      {/* Gráfico barras */}
      <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', padding: '20px', marginBottom: '24px' }}>
        <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-neutral-900)', marginBottom: '12px' }}>
          Pedidos por Mes — Año 2023
        </p>
        <canvas ref={canvasRef} width={900} height={160} style={{ width: '100%', height: 'auto' }} />
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', alignItems: 'center' }}>
        <select value={estadoFiltro} onChange={e => setEst(e.target.value)} style={filterStyle}>
          <option value="">Todos los estados</option>
          <option value="ENTREGADO">Entregado</option>
          <option value="CANCELADO">Cancelado</option>
        </select>
        <input value={provFiltro} onChange={e => setProv(e.target.value)}
          placeholder="Buscar proveedor..." style={filterStyle} />
        <button onClick={handleExport}
          style={{ height: '40px', padding: '0 16px', background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', marginLeft: 'auto' }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1v8M4 6l3 3 3-3M2 11h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Exportar
        </button>
      </div>

      {/* Tabla */}
      <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--color-surface-alt)', borderBottom: '0.5px solid var(--color-neutral-300)' }}>
              {['ID', 'Proveedor', 'Fecha', 'Medicamentos', 'Monto Total', 'Estado Final', 'Responsable'].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: 'var(--color-primary)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(4)].map((_, i) => (
                <tr key={i}>{[...Array(7)].map((_, j) => (
                  <td key={j} style={{ padding: '14px 16px' }}>
                    <div style={{ height: '14px', background: '#f0f0f0', borderRadius: '4px' }} />
                  </td>
                ))}</tr>
              ))
            ) : data.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: '40px', textAlign: 'center', color: 'var(--color-neutral-500)' }}>Sin registros</td></tr>
            ) : data.map(p => (
              <tr key={p.id} style={{ borderBottom: '0.5px solid var(--color-neutral-300)' }}>
                <td style={{ padding: '14px 16px', fontSize: '13px', fontWeight: 600, color: 'var(--color-primary)' }}>{p.codigo}</td>
                <td style={{ padding: '14px 16px', fontSize: '14px' }}>{p.proveedor}</td>
                <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--color-neutral-500)' }}>{p.fecha}</td>
                <td style={{ padding: '14px 16px', fontSize: '14px', textAlign: 'center' }}>{p.totalMedicamentos}</td>
                <td style={{ padding: '14px 16px', fontSize: '14px', fontWeight: 600, color: 'var(--color-neutral-900)' }}>
                  S/ {p.montoTotal.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
                <td style={{ padding: '14px 16px' }}>
                  <Badge variante={p.estadoFinal === 'ENTREGADO' ? 'success' : 'danger'}>
                    {p.estadoFinal === 'ENTREGADO' ? 'Entregado' : 'Cancelado'}
                  </Badge>
                </td>
                <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--color-neutral-700)' }}>{p.responsable}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const filterStyle: React.CSSProperties = {
  height: '40px', padding: '0 12px',
  border: '0.5px solid var(--color-neutral-300)',
  borderRadius: '8px', fontSize: '14px', background: 'white', outline: 'none',
};

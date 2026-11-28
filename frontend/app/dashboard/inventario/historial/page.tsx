'use client';

import React, { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/Badge';
import api from '@/lib/api';

interface Movimiento {
  id: number;
  fecha: string;
  medicamento: string;
  tipo: 'ENTRADA' | 'SALIDA';
  cantidad: number;
  responsable: string;
  area: string;
  lote: string;
}

const MOCK: Movimiento[] = [
  { id: 1, fecha: '2023-10-27 09:30', medicamento: 'Paracetamol 500mg', tipo: 'ENTRADA', cantidad: 500,  responsable: 'Lic. Elena Ruiz',   area: 'Farmacia Principal', lote: 'P500-A' },
  { id: 2, fecha: '2023-10-27 08:15', medicamento: 'Amoxicilina 1g',    tipo: 'SALIDA',  cantidad: 150,  responsable: 'Dr. Carlos López',  area: 'UCI',               lote: 'A100-B' },
  { id: 3, fecha: '2023-10-26 16:45', medicamento: 'Ibuprofeno 600mg',  tipo: 'ENTRADA', cantidad: 200,  responsable: 'Lic. Ana García',   area: 'Almacén Central',   lote: 'I600-C' },
  { id: 4, fecha: '2023-10-26 14:00', medicamento: 'Omeprazol 20mg',    tipo: 'SALIDA',  cantidad: 50,   responsable: 'Lic. Elena Ruiz',   area: 'Quirófano',         lote: 'O200-D' },
];

export default function HistorialPage() {
  const [data, setData]           = useState<Movimiento[]>(MOCK);
  const [loading, setLoading]     = useState(false);
  const [fechaInicio, setFI]      = useState('');
  const [fechaFin, setFF]         = useState('');
  const [tipoFiltro, setTipoF]    = useState('');
  const [medFiltro, setMedF]      = useState('');
  const [respFiltro, setRespF]    = useState('');
  const [page, setPage]           = useState(0);

  useEffect(() => {
    setLoading(true);
    api.get('/movimientos/historial', { params: { page, fechaInicio, fechaFin, tipo: tipoFiltro, medicamento: medFiltro, responsable: respFiltro } })
      .then(r => setData(r.data.content ?? []))
      .catch(() => setData(MOCK))
      .finally(() => setLoading(false));
  }, [page, fechaInicio, fechaFin, tipoFiltro, medFiltro, respFiltro]);

  const totalEntradas = data.filter(m => m.tipo === 'ENTRADA').reduce((s, m) => s + m.cantidad, 0);
  const totalSalidas  = data.filter(m => m.tipo === 'SALIDA').reduce((s, m) => s + m.cantidad, 0);

  const handleExport = () => {
    const csv = ['Fecha,Medicamento,Tipo,Cantidad,Responsable,Área,Lote',
      ...data.map(m => `${m.fecha},${m.medicamento},${m.tipo},${m.cantidad},${m.responsable},${m.area},${m.lote}`)
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = 'historial_movimientos.csv'; a.click();
  };

  return (
    <div style={{ padding: '32px', fontFamily: 'var(--font-sans)' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-neutral-900)', marginBottom: '24px' }}>
        Historial de Movimientos de Inventario
      </h1>

      {/* Cards totales */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
        <div style={cardStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ color: 'var(--color-success)', background: 'var(--color-success-bg)', padding: '10px', borderRadius: '8px' }}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><rect x="2" y="12" width="4" height="6" fill="currentColor"/><rect x="8" y="8" width="4" height="10" fill="currentColor"/><rect x="14" y="4" width="4" height="14" fill="currentColor"/></svg>
            </span>
            <div>
              <p style={{ fontSize: '12px', color: 'var(--color-neutral-500)', marginBottom: '4px' }}>Total Entradas del Período</p>
              <p style={{ fontSize: '32px', fontWeight: 700, color: 'var(--color-neutral-900)' }}>{totalEntradas.toLocaleString()}</p>
            </div>
          </div>
        </div>
        <div style={cardStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ color: 'var(--color-danger)', background: 'var(--color-danger-bg)', padding: '10px', borderRadius: '8px' }}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><rect x="2" y="12" width="4" height="6" fill="currentColor"/><rect x="8" y="8" width="4" height="10" fill="currentColor"/><rect x="14" y="4" width="4" height="14" fill="currentColor"/></svg>
            </span>
            <div>
              <p style={{ fontSize: '12px', color: 'var(--color-neutral-500)', marginBottom: '4px' }}>Total Salidas del Período</p>
              <p style={{ fontSize: '32px', fontWeight: 700, color: 'var(--color-neutral-900)' }}>{totalSalidas.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
        <input type="date" value={fechaInicio} onChange={e => setFI(e.target.value)} style={filterInput} placeholder="Desde" />
        <input type="date" value={fechaFin}    onChange={e => setFF(e.target.value)} style={filterInput} placeholder="Hasta" />
        <select value={tipoFiltro} onChange={e => setTipoF(e.target.value)} style={filterInput}>
          <option value="">All, Entrada, Salida</option>
          <option value="ENTRADA">Entrada</option>
          <option value="SALIDA">Salida</option>
        </select>
        <input value={medFiltro}  onChange={e => setMedF(e.target.value)}  placeholder="Medicamento" style={filterInput} />
        <input value={respFiltro} onChange={e => setRespF(e.target.value)} placeholder="Responsable"  style={filterInput} />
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
            <tr style={{ borderBottom: '0.5px solid var(--color-neutral-300)', background: 'var(--color-surface-alt)' }}>
              {['Fecha', 'Medicamento', 'Tipo', 'Cantidad', 'Responsable', 'Área', 'Lote'].map(h => (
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
            ) : data.map(m => (
              <tr key={m.id}
                style={{ borderBottom: '0.5px solid var(--color-neutral-300)', background: m.tipo === 'ENTRADA' ? 'rgba(15,110,86,0.03)' : 'rgba(185,28,28,0.03)' }}>
                <td style={tdStyle}>{m.fecha}</td>
                <td style={{ ...tdStyle, fontWeight: 500 }}>{m.medicamento}</td>
                <td style={{ padding: '14px 16px' }}>
                  <Badge variante={m.tipo === 'ENTRADA' ? 'success' : 'danger'}>{m.tipo === 'ENTRADA' ? 'Entrada' : 'Salida'}</Badge>
                </td>
                <td style={{ ...tdStyle, fontWeight: 600, color: m.tipo === 'ENTRADA' ? 'var(--color-success)' : 'var(--color-danger)' }}>
                  {m.tipo === 'ENTRADA' ? '+' : '-'}{m.cantidad}
                </td>
                <td style={tdStyle}>{m.responsable}</td>
                <td style={tdStyle}>{m.area}</td>
                <td style={tdStyle}>{m.lote}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Paginación */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', padding: '12px 16px', gap: '8px', borderTop: '0.5px solid var(--color-neutral-300)' }}>
          <button onClick={() => setPage(p => Math.max(0, p - 1))}
            style={{ width: '32px', height: '32px', border: '0.5px solid var(--color-neutral-300)', borderRadius: '6px', background: 'white', cursor: 'pointer', fontSize: '14px' }}>‹</button>
          <span style={{ width: '32px', height: '32px', background: 'var(--color-primary)', color: 'white', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px' }}>{page + 1}</span>
          <button onClick={() => setPage(p => p + 1)}
            style={{ width: '32px', height: '32px', border: '0.5px solid var(--color-neutral-300)', borderRadius: '6px', background: 'white', cursor: 'pointer', fontSize: '14px' }}>›</button>
        </div>
      </div>
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  background: 'white', border: '0.5px solid var(--color-neutral-300)',
  borderRadius: '12px', padding: '20px',
};
const filterInput: React.CSSProperties = {
  height: '40px', padding: '0 12px',
  border: '0.5px solid var(--color-neutral-300)',
  borderRadius: '8px', fontSize: '13px', outline: 'none',
  background: 'white',
};
const tdStyle: React.CSSProperties = {
  padding: '14px 16px', fontSize: '14px', color: 'var(--color-neutral-700)',
};

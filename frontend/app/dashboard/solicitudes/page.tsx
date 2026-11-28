'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import api from '@/lib/api';

type EstadoSol = 'PENDIENTE' | 'APROBADA' | 'RECHAZADA' | 'ENTREGADA' | 'DISPENSADA' | 'CANCELADA';
type Urgencia  = 'NORMAL' | 'URGENTE' | 'CRITICA';

interface Solicitud {
  id: number; medicamento: string; cantidad: number;
  urgencia: Urgencia; fechaSolicitud: string;
  estado: EstadoSol; observacionesFarmaceutico?: string;
}

const MOCK: Solicitud[] = [
  { id: 1, medicamento: 'Paracetamol 500mg', cantidad: 20,  urgencia: 'NORMAL',  fechaSolicitud: '2023-10-27', estado: 'APROBADA',  observacionesFarmaceutico: 'Dispensado en Farmacia Central' },
  { id: 2, medicamento: 'Amoxicilina 1g',    cantidad: 10,  urgencia: 'URGENTE', fechaSolicitud: '2023-10-27', estado: 'PENDIENTE'  },
  { id: 3, medicamento: 'Insulina Glargina', cantidad: 5,   urgencia: 'CRITICA', fechaSolicitud: '2023-10-26', estado: 'RECHAZADA', observacionesFarmaceutico: 'Sin stock. Se solicitó pedido urgente.' },
  { id: 4, medicamento: 'Ibuprofeno 600mg',  cantidad: 30,  urgencia: 'NORMAL',  fechaSolicitud: '2023-10-25', estado: 'APROBADA'  },
];

const estadoBadge = (e: EstadoSol) => {
  const map: Record<string, ['success'|'warning'|'danger'|'neutral'|'info', string]> = {
    PENDIENTE:  ['warning', 'Pendiente'],
    APROBADA:   ['success', 'Aprobada'],
    RECHAZADA:  ['danger',  'Rechazada'],
    ENTREGADA:  ['neutral', 'Entregada'],
    DISPENSADA: ['neutral', 'Dispensada'],
    CANCELADA:  ['danger',  'Cancelada'],
  };
  const v = map[e] ?? ['neutral', e];
  return <Badge variante={v[0]}>{v[1]}</Badge>;
};

const urgenciaBadge = (u: Urgencia) => {
  const map: Record<string, ['info'|'warning'|'danger', string]> = {
    NORMAL: ['info', 'Normal'], URGENTE: ['warning', 'Urgente'], CRITICA: ['danger', 'Crítica'],
  };
  const v = map[u] ?? ['info', u];
  return <Badge variante={v[0]}>{v[1]}</Badge>;
};

function mapSolicitud(s: any): Solicitud {
  return {
    id: s.id,
    medicamento: s.medicamento?.nombreMedicamento ?? s.medicamento?.nombre ?? '—',
    cantidad: s.cantidad,
    urgencia: (s.urgencia ?? 'NORMAL').toUpperCase() as Urgencia,
    fechaSolicitud: s.fechaSolicitud?.substring(0, 10) ?? '—',
    estado: (s.estado ?? 'pendiente').toUpperCase() as EstadoSol,
    observacionesFarmaceutico: s.observaciones,
  };
}

export default function MisSolicitudesPage() {
  const [data, setData]          = useState<Solicitud[]>(MOCK);
  const [estadoFiltro, setEst]   = useState('');
  const [urgenciaFiltro, setUrg] = useState('');
  const [loading, setLoading]    = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get('/solicitudes', { params: { estado: estadoFiltro || undefined, urgencia: urgenciaFiltro || undefined } })
      .then(r => {
        const raw = r.data.data?.content ?? r.data.data ?? r.data.content ?? [];
        setData(raw.map(mapSolicitud));
      })
      .catch(() => {
        setData(MOCK.filter(s =>
          (!estadoFiltro   || s.estado   === estadoFiltro) &&
          (!urgenciaFiltro || s.urgencia === urgenciaFiltro)
        ));
      })
      .finally(() => setLoading(false));
  }, [estadoFiltro, urgenciaFiltro]);

  const pendientes   = data.filter(s => s.estado === 'PENDIENTE').length;
  const aprobadasHoy = data.filter(s => s.estado === 'APROBADA').length;
  const rechazadas   = data.filter(s => s.estado === 'RECHAZADA').length;

  return (
    <div style={{ padding: '32px', fontFamily: 'var(--font-sans)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-neutral-900)' }}>Mis Solicitudes</h1>
        <Link href="/dashboard/solicitudes/nueva">
          <button style={{ height: '40px', padding: '0 20px', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
            + Nueva solicitud
          </button>
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Pendientes',    value: pendientes,   color: 'var(--color-warning)', bg: 'var(--color-warning-bg)' },
          { label: 'Aprobadas hoy', value: aprobadasHoy, color: 'var(--color-success)', bg: 'var(--color-success-bg)' },
          { label: 'Rechazadas',    value: rechazadas,   color: 'var(--color-danger)',  bg: 'var(--color-danger-bg)'  },
        ].map(c => (
          <div key={c.label} style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ width: '44px', height: '44px', background: c.bg, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', fontWeight: 700, color: c.color }}>
              {c.value}
            </span>
            <span style={{ fontSize: '14px', color: 'var(--color-neutral-700)', fontWeight: 500 }}>{c.label}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
        <select value={estadoFiltro} onChange={e => setEst(e.target.value)} style={filterStyle}>
          <option value="">Todos los estados</option>
          <option value="PENDIENTE">Pendiente</option>
          <option value="APROBADA">Aprobada</option>
          <option value="RECHAZADA">Rechazada</option>
          <option value="DISPENSADA">Dispensada</option>
          <option value="CANCELADA">Cancelada</option>
        </select>
        <select value={urgenciaFiltro} onChange={e => setUrg(e.target.value)} style={filterStyle}>
          <option value="">Toda urgencia</option>
          <option value="NORMAL">Normal</option>
          <option value="URGENTE">Urgente</option>
          <option value="CRITICA">Crítica</option>
        </select>
      </div>

      <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--color-surface-alt)', borderBottom: '0.5px solid var(--color-neutral-300)' }}>
              {['ID', 'Medicamento', 'Cantidad', 'Urgencia', 'Fecha', 'Estado', 'Observaciones del Farmacéutico'].map(h => (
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
              <tr><td colSpan={7} style={{ padding: '40px', textAlign: 'center', color: 'var(--color-neutral-500)' }}>No hay solicitudes</td></tr>
            ) : data.map(s => (
              <tr key={s.id} style={{ borderBottom: '0.5px solid var(--color-neutral-300)' }}>
                <td style={{ padding: '14px 16px', fontSize: '13px', fontWeight: 600, color: 'var(--color-primary)' }}>SOL-{s.id}</td>
                <td style={{ padding: '14px 16px', fontSize: '14px', fontWeight: 500 }}>{s.medicamento}</td>
                <td style={{ padding: '14px 16px', fontSize: '14px' }}>{s.cantidad}</td>
                <td style={{ padding: '14px 16px' }}>{urgenciaBadge(s.urgencia)}</td>
                <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--color-neutral-500)' }}>{s.fechaSolicitud}</td>
                <td style={{ padding: '14px 16px' }}>{estadoBadge(s.estado)}</td>
                <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--color-neutral-500)', maxWidth: '200px' }}>
                  {s.observacionesFarmaceutico ?? '—'}
                </td>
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
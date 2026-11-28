'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/Badge';
import api from '@/lib/api';

interface AlertaDetalle {
  id: number;
  tipo: string;
  titulo: string;
  severidad: 'CRITICA' | 'ALTA' | 'MEDIA';
  fechaGeneracion: string;
  medicamento: string;
  medicamentoId: number;
  descripcion: string;
  stockActual: number;
  stockMinimo: number;
  estado: 'ACTIVA' | 'ATENDIDA';
  historialAcciones: { fecha: string; accion: string; usuario: string }[];
}

const MOCK: AlertaDetalle = {
  id: 1,
  tipo: 'STOCK_CRITICO',
  titulo: 'Alerta Stock Crítico',
  severidad: 'CRITICA',
  fechaGeneracion: '2023-10-27 09:30',
  medicamento: 'Paracetamol 500mg',
  medicamentoId: 1,
  descripcion: 'El stock actual ha caído por debajo del umbral mínimo de seguridad. Alto riesgo de desabastecimiento inminente.',
  stockActual: 50,
  stockMinimo: 100,
  estado: 'ACTIVA',
  historialAcciones: [
    { fecha: '2023-10-27 10:15', accion: 'Alerta asignada a Lic. Elena Ruiz.', usuario: 'Sistema' },
    { fecha: '2023-10-27 09:30', accion: 'Alerta generada automáticamente.', usuario: 'Sistema' },
  ],
};

export default function DetalleAlertaPage() {
  const { id } = useParams();
  const router  = useRouter();
  const [data, setData]       = useState<AlertaDetalle>(MOCK);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/alertas/${id}`)
      .then(r => setData(r.data.data))
      .catch(() => setData({ ...MOCK, id: Number(id) }))
      .finally(() => setLoading(false));
  }, [id]);

  const marcarAtendida = async () => {
    try {
      await api.put(`/alertas/${id}/atender`);
      setData(prev => ({ ...prev, estado: 'ATENDIDA' }));
    } catch {
      setData(prev => ({ ...prev, estado: 'ATENDIDA' }));
    }
  };

  const pct = Math.min(100, Math.round((data.stockActual / data.stockMinimo) * 100));

  if (loading) return <div style={{ padding: '32px', fontFamily: 'var(--font-sans)', color: 'var(--color-neutral-500)' }}>Cargando...</div>;

  return (
    <div style={{ padding: '32px', fontFamily: 'var(--font-sans)' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-neutral-900)', marginBottom: '24px' }}>
        Detalle de Alerta - A-{String(data.id).padStart(5, '0')}
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px', alignItems: 'start' }}>
        {/* Card principal */}
        <div style={cardStyle}>
          {/* Header alerta */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <span style={{ color: 'var(--color-danger)', fontSize: '24px' }}>⚠</span>
            <span style={{ fontSize: '20px', fontWeight: 700, color: 'var(--color-neutral-900)' }}>{data.titulo}</span>
            <Badge variante="danger">{data.severidad === 'CRITICA' ? 'Crítica' : data.severidad === 'ALTA' ? 'Alta' : 'Media'}</Badge>
            {data.estado === 'ATENDIDA' && <Badge variante="neutral">Atendida</Badge>}
          </div>

          <p style={{ fontSize: '14px', color: 'var(--color-neutral-700)', marginBottom: '8px' }}>
            <strong>Fecha de Generación:</strong> {data.fechaGeneracion}
          </p>
          <p style={{ fontSize: '14px', color: 'var(--color-neutral-700)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <strong>Medicamento:</strong>
            <a href={`/dashboard/inventario/${data.medicamentoId}`}
              style={{ color: 'var(--color-primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
              🚑 {data.medicamento} ↗
            </a>
          </p>

          <div style={{ background: 'var(--color-surface-alt)', borderRadius: '8px', padding: '16px', marginBottom: '20px' }}>
            <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-neutral-700)', marginBottom: '8px' }}>Descripción</p>
            <p style={{ fontSize: '14px', color: 'var(--color-neutral-700)', lineHeight: 1.6 }}>{data.descripcion}</p>
          </div>

          <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-neutral-700)', marginBottom: '12px' }}>Comparativa de Stock</p>
          <p style={{ fontSize: '14px', color: 'var(--color-neutral-700)', marginBottom: '4px' }}>
            Stock Actual: <strong style={{ color: 'var(--color-danger)', fontSize: '16px' }}>{data.stockActual}</strong> unidades
          </p>
          <p style={{ fontSize: '14px', color: 'var(--color-neutral-700)', marginBottom: '12px' }}>
            Stock Mínimo: <strong style={{ fontSize: '16px' }}>{data.stockMinimo}</strong> unidades
          </p>
          <div style={{ background: 'var(--color-neutral-300)', borderRadius: '99px', height: '8px', overflow: 'hidden' }}>
            <div style={{ width: `${pct}%`, height: '100%', background: pct < 60 ? 'var(--color-danger)' : 'var(--color-success)', borderRadius: '99px', transition: 'width 0.3s' }} />
          </div>
        </div>

        {/* Panel derecho */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Acciones sugeridas */}
          <div style={cardStyle}>
            <p style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-neutral-900)', marginBottom: '16px' }}>Acciones Sugeridas</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button onClick={() => router.push('/dashboard/pedidos/nuevo')}
                style={accionBtn('var(--color-primary)', 'white')}>
                🚚 Crear Pedido a Proveedor
              </button>
              <button style={accionBtn('white', 'var(--color-neutral-900)')}>
                +− Ajustar Stock Manualmente
              </button>
              <button onClick={marcarAtendida} disabled={data.estado === 'ATENDIDA'}
                style={accionBtn('white', 'var(--color-neutral-900)', data.estado === 'ATENDIDA')}>
                ✓ Marcar como Atendida
              </button>
              <button style={accionBtn('white', 'var(--color-neutral-900)')}>
                👤 Asignar a Usuario
              </button>
            </div>
          </div>

          {/* Historial de acciones */}
          <div style={cardStyle}>
            <p style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-neutral-900)', marginBottom: '16px' }}>Historial de Acciones</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {data.historialAcciones.map((h, i) => (
                <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                  <div>
                    <p style={{ fontSize: '12px', color: 'var(--color-neutral-500)' }}>{h.fecha.split(' ')[0]}</p>
                    <p style={{ fontSize: '12px', color: 'var(--color-neutral-500)' }}>{h.fecha.split(' ')[1]}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '13px', color: 'var(--color-neutral-700)' }}>{h.accion}</p>
                    <p style={{ fontSize: '12px', color: 'var(--color-neutral-500)' }}>(User: {h.usuario})</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  background: 'white', border: '0.5px solid var(--color-neutral-300)',
  borderRadius: '12px', padding: '24px',
};
const accionBtn = (bg: string, color: string, disabled = false): React.CSSProperties => ({
  width: '100%', padding: '10px 16px', background: bg, color,
  border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px',
  fontSize: '14px', fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer',
  textAlign: 'left', opacity: disabled ? 0.5 : 1,
});

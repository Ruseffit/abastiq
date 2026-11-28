'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import api from '@/lib/api';

type EstadoPedido = 'borrador' | 'enviado' | 'confirmado' | 'en_transito' | 'entregado' | 'cancelado';

const ESTADOS: EstadoPedido[] = ['borrador', 'enviado', 'confirmado', 'en_transito', 'entregado'];
const ESTADO_LABEL: Record<string, string> = {
  borrador: 'Borrador', enviado: 'Enviado', confirmado: 'Confirmado',
  en_transito: 'En Tránsito', entregado: 'Entregado', cancelado: 'Cancelado',
};

interface DetallePedido {
  medicamentoId: string;
  cantidad: number;
  precioUnitario: number;
}

interface PedidoDetalle {
  id: number;
  estado: EstadoPedido;
  observaciones?: string;
  fechaEstimada?: string;
  fechaPedido?: string;
  total?: number;
  proveedor?: { nombre?: string; correo?: string };
  responsable?: { nombre?: string; correo?: string };
  detalles?: DetallePedido[];
}

export default function SeguimientoPedidoPage() {
  const { id } = useParams();
  const [data, setData] = useState<PedidoDetalle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/pedidos/${id}`)
      .then(r => setData(r.data.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [id]);

  const actualizarEstado = async (nuevoEstado: string) => {
    try {
      await api.put(`/pedidos/${id}/estado`, { estado: nuevoEstado });
      setData(prev => prev ? { ...prev, estado: nuevoEstado as EstadoPedido } : prev);
    } catch { alert('Error al actualizar estado'); }
  };

  if (loading) return <div style={{ padding: '32px' }}>Cargando...</div>;
  if (!data) return <div style={{ padding: '32px' }}>No se pudo cargar el pedido.</div>;

  const estadoIdx = ESTADOS.indexOf(data.estado);
  const detalles = data.detalles ?? [];

  return (
    <div style={{ padding: '32px', fontFamily: 'var(--font-sans)' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-neutral-900)', marginBottom: '24px' }}>
        Seguimiento de Pedido #{data.id}
      </h1>

      {/* Timeline */}
      <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', padding: '28px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', position: 'relative' }}>
          <div style={{ position: 'absolute', top: '14px', left: '14px', right: '14px', height: '2px', background: 'var(--color-neutral-300)', zIndex: 0 }}>
            <div style={{ width: `${estadoIdx >= 0 ? (estadoIdx / (ESTADOS.length - 1)) * 100 : 0}%`, height: '100%', background: 'var(--color-primary)', transition: 'width 0.5s' }} />
          </div>
          {ESTADOS.map((e, i) => {
            const done = i < estadoIdx;
            const curr = i === estadoIdx;
            return (
              <div key={e} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, zIndex: 1 }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: done || curr ? 'var(--color-primary)' : 'var(--color-neutral-300)', border: `2px solid ${done || curr ? 'var(--color-primary)' : 'var(--color-neutral-300)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '12px', fontWeight: 700 }}>
                  {done ? '✓' : curr ? '●' : ''}
                </div>
                <span style={{ fontSize: '12px', marginTop: '8px', textAlign: 'center', color: curr ? 'var(--color-primary)' : done ? 'var(--color-neutral-700)' : 'var(--color-neutral-500)', fontWeight: curr ? 700 : 400, maxWidth: '90px' }}>
                  {ESTADO_LABEL[e]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px' }}>
        {/* Detalles */}
        <div>
          <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', padding: '24px', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>Detalles del Pedido</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
              {[
                { label: 'Proveedor',   value: data.proveedor?.nombre ?? data.proveedor?.correo ?? '-' },
                { label: 'Responsable', value: data.responsable?.nombre ?? data.responsable?.correo ?? '-' },
                { label: 'Fecha Pedido', value: data.fechaPedido?.slice(0, 10) ?? '-' },
                { label: 'Fecha Estimada', value: data.fechaEstimada?.slice(0, 10) ?? '-' },
                { label: 'Observaciones', value: data.observaciones ?? '-' },
                { label: 'Total', value: data.total != null ? `S/ ${data.total.toFixed(2)}` : '-' },
              ].map(f => (
                <p key={f.label} style={{ fontSize: '14px', color: 'var(--color-neutral-700)' }}>
                  <strong>{f.label}:</strong> {f.value}
                </p>
              ))}
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '0.5px solid var(--color-neutral-300)', background: 'var(--color-surface-alt)' }}>
                  {['Medicamento ID', 'Cantidad', 'Precio Unit.', 'Subtotal'].map(h => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: 'var(--color-primary)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {detalles.length === 0 ? (
                  <tr><td colSpan={4} style={{ padding: '16px 12px', color: 'var(--color-neutral-500)', fontSize: '14px' }}>Sin medicamentos registrados</td></tr>
                ) : detalles.map((m, i) => (
                  <tr key={i} style={{ borderBottom: '0.5px solid var(--color-neutral-300)' }}>
                    <td style={{ padding: '10px 12px', fontSize: '14px' }}>{m.medicamentoId}</td>
                    <td style={{ padding: '10px 12px', fontSize: '14px' }}>{m.cantidad}</td>
                    <td style={{ padding: '10px 12px', fontSize: '14px' }}>S/ {m.precioUnitario?.toFixed(2) ?? '0.00'}</td>
                    <td style={{ padding: '10px 12px', fontSize: '14px', fontWeight: 600 }}>S/ {((m.precioUnitario ?? 0) * m.cantidad).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Acciones */}
        <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', padding: '24px', height: 'fit-content' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>Acciones</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {data.estado === 'enviado' && (
              <button onClick={() => actualizarEstado('confirmado')} style={btnStyle('var(--color-primary)', 'white')}>
                ✓ Confirmar pedido
              </button>
            )}
            {data.estado === 'confirmado' && (
              <button onClick={() => actualizarEstado('en_transito')} style={btnStyle('var(--color-primary)', 'white')}>
                🚚 Marcar en tránsito
              </button>
            )}
            {data.estado === 'en_transito' && (
              <button onClick={() => actualizarEstado('entregado')} style={btnStyle('var(--color-primary)', 'white')}>
                ✓ Marcar entregado
              </button>
            )}
            {!['entregado', 'cancelado'].includes(data.estado) && (
              <button onClick={() => actualizarEstado('cancelado')} style={btnStyle('white', 'var(--color-danger, #dc2626)')}>
                ✕ Cancelar pedido
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const btnStyle = (bg: string, color: string): React.CSSProperties => ({
  width: '100%', padding: '11px 16px', background: bg, color,
  border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px',
  fontSize: '14px', fontWeight: 600, cursor: 'pointer', textAlign: 'left',
});
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import api from '@/lib/api';

type EstadoPedido = 'borrador' | 'enviado' | 'confirmado' | 'en_transito' | 'entregado' | 'cancelado';

interface Pedido {
  id: number;
  codigo: string;
  proveedor: string;
  medicamentosResumen: string;
  fechaPedido: string;
  fechaEstimada: string;
  estado: EstadoPedido;
}

const estadoVariant = (e: string) => {
  const map: Record<string, 'neutral' | 'info' | 'warning' | 'success' | 'danger'> = {
    borrador: 'neutral', enviado: 'info', confirmado: 'warning',
    en_transito: 'warning', entregado: 'success', cancelado: 'danger',
  };
  return map[e.toLowerCase()] || 'neutral';
};

const estadoLabel = (e: string) => {
  const map: Record<string, string> = {
    borrador: 'Borrador', enviado: 'Enviado', confirmado: 'Confirmado',
    en_transito: 'En Transito', entregado: 'Entregado', cancelado: 'Cancelado',
  };
  return map[e.toLowerCase()] || e;
};

// Estados que el proveedor puede asignar
const ESTADOS_PROVEEDOR: { valor: EstadoPedido; label: string }[] = [
  { valor: 'confirmado',  label: 'Confirmar pedido' },
  { valor: 'en_transito', label: 'Marcar en transito' },
  { valor: 'entregado',   label: 'Marcar entregado' },
];

export default function PedidosPage() {
  const [pedidos, setPedidos]   = useState<Pedido[]>([]);
  const [estado, setEstado]     = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [loading, setLoading]   = useState(true);
  const [rol, setRol]           = useState('');
  const [cambiandoId, setCambiandoId] = useState<number | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('abastiq_user');
      if (raw) {
        const u = JSON.parse(raw);
        setRol(u?.rol ?? '');
      }
    } catch {}
  }, []);

  const cargarPedidos = useCallback(() => {
    setLoading(true);
    api.get('/pedidos', { params: { size: 100 } })
      .then(r => {
        const raw = r.data?.content || r.data?.data?.content || r.data?.data || r.data || [];
        const lista = Array.isArray(raw) ? raw : [];
        const mapeados: Pedido[] = lista.map((p: any) => {
          const est = String(p.estado || 'borrador').toLowerCase() as EstadoPedido;
          const cantItems = Array.isArray(p.detalles) ? p.detalles.length : 0;
          return {
            id: p.id,
            codigo: p.codigo || `PED-${String(p.id).padStart(4, '0')}`,
            proveedor: typeof p.proveedor === 'object'
              ? (p.proveedor?.nombre || 'Sin proveedor')
              : (p.proveedor || 'Sin proveedor'),
            medicamentosResumen: p.medicamentosResumen || `${cantItems} ${cantItems === 1 ? 'medicamento' : 'medicamentos'}`,
            fechaPedido:   p.fechaPedido   ? String(p.fechaPedido).split('T')[0]   : '-',
            fechaEstimada: p.fechaEstimada ? String(p.fechaEstimada).split('T')[0] : '-',
            estado: est,
          };
        });
        setPedidos(mapeados);
      })
      .catch(() => setPedidos([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { cargarPedidos(); }, [cargarPedidos]);

  const handleCambiarEstado = async (id: number, nuevoEstado: string) => {
    setCambiandoId(id);
    try {
      await api.put(`/pedidos/${id}/estado`, { estado: nuevoEstado, observaciones: '' });
      cargarPedidos();
    } catch {
      alert('No se pudo actualizar el estado del pedido.');
    } finally {
      setCambiandoId(null);
    }
  };

  const handleCancelar = async (id: number) => {
    if (!confirm('Deseas cancelar este pedido?')) return;
    await handleCambiarEstado(id, 'cancelado');
  };

  const filtrados = pedidos.filter(p =>
    (!estado || p.estado === estado) &&
    (!busqueda || p.proveedor.toLowerCase().includes(busqueda.toLowerCase()) || p.codigo.toLowerCase().includes(busqueda.toLowerCase()))
  );

  const activos    = pedidos.filter(p => ['enviado', 'confirmado', 'en_transito'].includes(p.estado)).length;
  const enTransito = pedidos.filter(p => p.estado === 'en_transito').length;
  const entregados = pedidos.filter(p => p.estado === 'entregado').length;
  const esProveedor = rol === 'proveedor';

  return (
    <div style={{ padding: '32px', fontFamily: 'var(--font-sans)' }}>
      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Pedidos Activos',     value: activos,    icon: '📦', color: 'var(--color-primary)' },
          { label: 'En Transito',         value: enTransito, icon: '🚚', color: 'var(--color-warning)' },
          { label: 'Entregados este mes', value: entregados, icon: '✅', color: 'var(--color-success)' },
        ].map(k => (
          <div key={k.label} style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ fontSize: '28px' }}>{k.icon}</span>
            <div>
              <p style={{ fontSize: '28px', fontWeight: 700, color: k.color, lineHeight: 1 }}>{k.value}</p>
              <p style={{ fontSize: '13px', color: 'var(--color-neutral-500)', marginTop: '4px' }}>{k.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filtros + boton */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', alignItems: 'center' }}>
        <select value={estado} onChange={e => setEstado(e.target.value)} style={filterStyle}>
          <option value="">Todos los estados</option>
          {(['borrador','enviado','confirmado','en_transito','entregado','cancelado'] as EstadoPedido[]).map(e => (
            <option key={e} value={e}>{estadoLabel(e)}</option>
          ))}
        </select>
        <input value={busqueda} onChange={e => setBusqueda(e.target.value)}
          placeholder="Buscar codigo o proveedor..." style={filterStyle} />
        {!esProveedor && (
          <Link href="/dashboard/pedidos/nuevo" style={{ marginLeft: 'auto' }}>
            <button style={{ height: '40px', padding: '0 20px', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
              + Crear pedido
            </button>
          </Link>
        )}
      </div>

      {/* Tabla */}
      <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--color-surface-alt)', borderBottom: '0.5px solid var(--color-neutral-300)' }}>
              {['ID Pedido', 'Proveedor', 'Medicamentos', 'Fecha Pedido', 'Fecha Estimada', 'Estado', 'Acciones'].map(h => (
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
            ) : filtrados.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '24px', textAlign: 'center', color: 'var(--color-neutral-500)', fontSize: '14px' }}>
                  No hay pedidos registrados
                </td>
              </tr>
            ) : filtrados.map(p => (
              <tr key={p.id} style={{ borderBottom: '0.5px solid var(--color-neutral-300)' }}>
                <td style={{ padding: '14px 16px', fontSize: '14px', fontWeight: 600, color: 'var(--color-primary)' }}>{p.codigo}</td>
                <td style={{ padding: '14px 16px', fontSize: '14px' }}>{p.proveedor}</td>
                <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--color-neutral-500)' }}>{p.medicamentosResumen}</td>
                <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--color-neutral-700)' }}>{p.fechaPedido}</td>
                <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--color-neutral-700)' }}>{p.fechaEstimada}</td>
                <td style={{ padding: '14px 16px' }}>
                  <Badge variante={estadoVariant(p.estado)}>{estadoLabel(p.estado)}</Badge>
                </td>
                <td style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <Link href={`/dashboard/pedidos/${p.id}`}>
                      <button style={{ padding: '5px 12px', background: 'var(--color-primary-muted)', color: 'var(--color-primary)', border: 'none', borderRadius: '6px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                        Ver
                      </button>
                    </Link>

                    {/* Acciones del proveedor */}
                    {esProveedor && p.estado !== 'entregado' && p.estado !== 'cancelado' && (
                      ESTADOS_PROVEEDOR
                        .filter(s => {
                          if (p.estado === 'enviado')      return s.valor === 'confirmado';
                          if (p.estado === 'confirmado')   return s.valor === 'en_transito';
                          if (p.estado === 'en_transito')  return s.valor === 'entregado';
                          return false;
                        })
                        .map(s => (
                          <button key={s.valor}
                            onClick={() => handleCambiarEstado(p.id, s.valor)}
                            disabled={cambiandoId === p.id}
                            style={{ padding: '5px 12px', background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0', borderRadius: '6px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                            {cambiandoId === p.id ? '...' : s.label}
                          </button>
                        ))
                    )}

                    {/* Cancelar — solo admin/farmaceutico */}
                    {!esProveedor && p.estado !== 'cancelado' && p.estado !== 'entregado' && (
                      <button onClick={() => handleCancelar(p.id)}
                        style={{ padding: '5px 10px', background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '6px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                        Cancelar
                      </button>
                    )}
                  </div>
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
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import api from '@/lib/api';

type Severidad = 'CRITICA' | 'ALTA' | 'MEDIA';
type TipoAlerta = 'STOCK_CRITICO' | 'VENCIMIENTO' | 'DESABASTECIMIENTO' | 'PEDIDO_RETRASADO';

interface Alerta {
  id: number;
  tipo: TipoAlerta;
  titulo: string;
  medicamento: string;
  severidad: Severidad;
  fecha: string;
  estado: 'ACTIVA' | 'ATENDIDA';
}

const tipoIcon: Record<TipoAlerta, React.ReactNode> = {
  STOCK_CRITICO:     <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 2L16 15H2L9 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/><path d="M9 7v4M9 12.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  VENCIMIENTO:       <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.5"/><path d="M9 5v4l3 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  DESABASTECIMIENTO: <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M3 9h12M9 3v12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  PEDIDO_RETRASADO:  <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="2" y="4" width="14" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.5"/><path d="M5 4V3M13 4V3M2 8h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
};

const tipoLabels: Record<TipoAlerta, string> = {
  STOCK_CRITICO: 'Stock Crítico',
  VENCIMIENTO: 'Vencimiento',
  DESABASTECIMIENTO: 'Desabastecimiento',
  PEDIDO_RETRASADO: 'Pedido Retrasado',
};

const severidadBadge = (s: Severidad) => {
  if (s === 'CRITICA') return <Badge variante="danger">Crítica</Badge>;
  if (s === 'ALTA')    return <Badge variante="warning">Alta</Badge>;
  return <Badge variante="info">Media</Badge>;
};

const limpiarTexto = (txt: string) => {
  if (!txt) return '';
  return txt
    .replace(/Ã¢€”|ÃÂ¢\?\?/g, '—')
    .replace(/dÃÆ\?as|dÃ­as/g, 'días')
    .replace(/mÃÆ\?nimo|mÃ­nimo/g, 'mínimo')
    .replace(/CrÃ­tico/g, 'Crítico');
};
export default function AlertasPage() {
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [filtro, setFiltro]   = useState<TipoAlerta | ''>('');
  const [loading, setLoading] = useState(true);

  const cargarAlertas = useCallback(() => {
    setLoading(true);
    api.get('/alertas', { params: { size: 100 } })
      .then(r => {
        const raw = r.data?.data?.content || r.data?.content || r.data?.data || r.data || [];
        const lista = Array.isArray(raw) ? raw : [];
        const mapeadas: Alerta[] = lista.map((a: any) => {
          const tipoNorm = String(a.tipo || 'STOCK_CRITICO').toUpperCase() as TipoAlerta;
          const sevNorm = String(a.severidad || 'MEDIA').toUpperCase() as Severidad;
          const estaAtendida = a.atendida === true || String(a.estado || '').toUpperCase() === 'ATENDIDA';
          const fechaRaw = a.fechaGeneracion || a.fechaAlerta || a.fecha || '';
          const fechaFmt = fechaRaw ? String(fechaRaw).replace('T', ' ').substring(0, 16) : '-';

          return {
            id: a.id,
            tipo: tipoLabels[tipoNorm] ? tipoNorm : 'STOCK_CRITICO',
            titulo: a.titulo || `${tipoLabels[tipoNorm] || 'Alerta'} — ${a.medicamentoId || ''}`.trim(),
            medicamento: limpiarTexto(a.descripcion || a.medicamento || a.medicamentoId || 'Sin descripción'),
            severidad: (['CRITICA', 'ALTA', 'MEDIA'].includes(sevNorm) ? sevNorm : 'MEDIA') as Severidad,
            fecha: fechaFmt,
            estado: estaAtendida ? 'ATENDIDA' : 'ACTIVA',
          };
        });
        setAlertas(mapeadas);
      })
      .catch(() => setAlertas([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    cargarAlertas();
  }, [cargarAlertas]);

  const criticas = alertas.filter(a => a.severidad === 'CRITICA' && a.estado === 'ACTIVA').length;
  const altas    = alertas.filter(a => a.severidad === 'ALTA'    && a.estado === 'ACTIVA').length;
  const medias   = alertas.filter(a => a.severidad === 'MEDIA'   && a.estado === 'ACTIVA').length;
  const total    = alertas.filter(a => a.estado === 'ACTIVA').length;
  const alertasFiltradas = filtro ? alertas.filter(a => a.tipo === filtro) : alertas;

  const marcarTodas = async () => {
    const activas = alertasFiltradas.filter(a => a.estado === 'ACTIVA');
    if (activas.length === 0) return;
    try {
      await Promise.all(activas.map(a => api.put(`/alertas/${a.id}/atender`)));
      cargarAlertas();
    } catch {
      setAlertas(prev => prev.map(a => ({ ...a, estado: 'ATENDIDA' as const })));
    }
  };

  return (
    <div style={{ padding: '32px', fontFamily: 'var(--font-sans)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-neutral-900)' }}>Centro de Alertas</h1>
        <button onClick={marcarTodas}
          style={{ height: '40px', padding: '0 20px', background: 'white', border: '0.5px solid var(--color-primary)', color: 'var(--color-primary)', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
          Marcar todas como atendidas
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Críticas',      value: criticas, color: 'var(--color-danger)',  bg: 'var(--color-danger-bg)' },
          { label: 'Altas',         value: altas,    color: 'var(--color-warning)', bg: 'var(--color-warning-bg)' },
          { label: 'Medias',        value: medias,   color: 'var(--color-info)',    bg: 'var(--color-info-bg)' },
          { label: 'Total activas', value: total,    color: 'var(--color-primary)', bg: 'var(--color-primary-light)' },
        ].map(c => (
          <div key={c.label} style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ width: '40px', height: '40px', background: c.bg, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: c.color, fontSize: '20px', fontWeight: 700 }}>{c.value}</span>
            <span style={{ fontSize: '13px', color: 'var(--color-neutral-700)', fontWeight: 500 }}>{c.label}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button onClick={() => setFiltro('')}
          style={{ padding: '6px 14px', borderRadius: '20px', border: '0.5px solid', borderColor: !filtro ? 'var(--color-primary)' : 'var(--color-neutral-300)', background: !filtro ? 'var(--color-primary)' : 'white', color: !filtro ? 'white' : 'var(--color-neutral-700)', fontSize: '13px', cursor: 'pointer' }}>
          Todas
        </button>
        {(['STOCK_CRITICO', 'VENCIMIENTO', 'DESABASTECIMIENTO', 'PEDIDO_RETRASADO'] as TipoAlerta[]).map(t => (
          <button key={t} onClick={() => setFiltro(t)}
            style={{ padding: '6px 14px', borderRadius: '20px', border: '0.5px solid', borderColor: filtro === t ? 'var(--color-primary)' : 'var(--color-neutral-300)', background: filtro === t ? 'var(--color-primary)' : 'white', color: filtro === t ? 'white' : 'var(--color-neutral-700)', fontSize: '13px', cursor: 'pointer' }}>
            {tipoLabels[t]}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {loading ? (
          [...Array(4)].map((_, i) => (
            <div key={i} style={{ background: '#f9f9f9', border: '0.5px solid var(--color-neutral-300)', borderRadius: '10px', padding: '16px', height: '60px' }} />
          ))
        ) : alertasFiltradas.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px', color: 'var(--color-neutral-500)' }}>No hay alertas registradas</div>
        ) : alertasFiltradas.map(a => (
          <div key={a.id} style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '10px', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px', opacity: a.estado === 'ATENDIDA' ? 0.6 : 1 }}>
            <span style={{ color: a.severidad === 'CRITICA' ? 'var(--color-danger)' : a.severidad === 'ALTA' ? 'var(--color-warning)' : 'var(--color-info)', flexShrink: 0 }}>
              {tipoIcon[a.tipo]}
            </span>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-neutral-900)', marginBottom: '2px' }}>{a.titulo}</p>
              <p style={{ fontSize: '13px', color: 'var(--color-neutral-500)' }}>{a.medicamento}</p>
            </div>
            {severidadBadge(a.severidad)}
            <span style={{ fontSize: '12px', color: 'var(--color-neutral-500)', whiteSpace: 'nowrap' }}>{a.fecha}</span>
            <Badge variante={a.estado === 'ACTIVA' ? 'warning' : 'neutral'}>{a.estado === 'ACTIVA' ? 'Activa' : 'Atendida'}</Badge>
            <Link href={`/dashboard/alertas/${a.id}`}>
              <button style={{ padding: '6px 14px', background: 'var(--color-primary-muted)', color: 'var(--color-primary)', border: 'none', borderRadius: '6px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                Ver detalle
              </button>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
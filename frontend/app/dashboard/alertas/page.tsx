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
  STOCK_CRITICO: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path d="M10 3L17 16H3L10 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M10 8v4M10 13.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  VENCIMIENTO: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M10 6v4.5l3 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  DESABASTECIMIENTO: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path d="M4 10h12M10 4v12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.5"/>
    </svg>
  ),
  PEDIDO_RETRASADO: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <rect x="3" y="5" width="14" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M6 5V4M14 5V4M3 9h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
};

const tipoLabels: Record<TipoAlerta, string> = {
  STOCK_CRITICO:     'Stock Crítico',
  VENCIMIENTO:       'Vencimiento',
  DESABASTECIMIENTO: 'Desabastecimiento',
  PEDIDO_RETRASADO:  'Pedido Retrasado',
};

const tipoColor: Record<TipoAlerta, { bg: string; color: string }> = {
  STOCK_CRITICO:     { bg: '#fef2f2', color: '#dc2626' },
  VENCIMIENTO:       { bg: '#fffbeb', color: '#d97706' },
  DESABASTECIMIENTO: { bg: '#eff6ff', color: '#2563eb' },
  PEDIDO_RETRASADO:  { bg: '#f5f3ff', color: '#7c3aed' },
};

const sevColor: Record<Severidad, { bg: string; color: string; label: string }> = {
  CRITICA: { bg: '#fef2f2', color: '#dc2626', label: 'Crítica' },
  ALTA:    { bg: '#fffbeb', color: '#d97706', label: 'Alta' },
  MEDIA:   { bg: '#f0fdf4', color: '#16a34a', label: 'Media' },
};

const limpiarTexto = (txt: string) => {
  if (!txt) return '';
  return txt
    .replace(/Ã¢€"|ÃÂ¢\?\?/g, '—')
    .replace(/dÃÆ\?as|dÃ­as/g, 'días')
    .replace(/mÃÆ\?nimo|mÃ­nimo/g, 'mínimo')
    .replace(/CrÃ­tico/g, 'Crítico');
};

const TIPOS = ['STOCK_CRITICO', 'VENCIMIENTO', 'DESABASTECIMIENTO', 'PEDIDO_RETRASADO'] as TipoAlerta[];

export default function AlertasPage() {
  const [alertas, setAlertas]   = useState<Alerta[]>([]);
  const [filtro, setFiltro]     = useState<TipoAlerta | ''>('');
  const [busqueda, setBusqueda] = useState('');
  const [loading, setLoading]   = useState(true);

  const cargarAlertas = useCallback(() => {
    setLoading(true);
    api.get('/alertas', { params: { size: 100 } })
      .then(r => {
        const raw = r.data?.data?.content || r.data?.content || r.data?.data || r.data || [];
        const lista = Array.isArray(raw) ? raw : [];
        const mapeadas: Alerta[] = lista.map((a: any) => {
          const tipoNorm    = String(a.tipo || 'STOCK_CRITICO').toUpperCase() as TipoAlerta;
          const sevNorm     = String(a.severidad || 'MEDIA').toUpperCase() as Severidad;
          const estaAtendida = a.atendida === true || String(a.estado || '').toUpperCase() === 'ATENDIDA';
          const fechaRaw    = a.fechaGeneracion || a.fechaAlerta || a.fecha || '';
          const fechaFmt    = fechaRaw ? String(fechaRaw).replace('T', ' ').substring(0, 16) : '-';
          return {
            id:          a.id,
            tipo:        tipoLabels[tipoNorm] ? tipoNorm : 'STOCK_CRITICO',
            titulo:      a.titulo || `${tipoLabels[tipoNorm] || 'Alerta'} — ${a.medicamentoId || ''}`.trim(),
            medicamento: limpiarTexto(a.descripcion || a.medicamento || a.medicamentoId || 'Sin descripción'),
            severidad:   (['CRITICA','ALTA','MEDIA'].includes(sevNorm) ? sevNorm : 'MEDIA') as Severidad,
            fecha:       fechaFmt,
            estado:      estaAtendida ? 'ATENDIDA' : 'ACTIVA',
          };
        });
        setAlertas(mapeadas);
      })
      .catch(() => setAlertas([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { cargarAlertas(); }, [cargarAlertas]);

  const criticas = alertas.filter(a => a.severidad === 'CRITICA' && a.estado === 'ACTIVA').length;
  const altas    = alertas.filter(a => a.severidad === 'ALTA'    && a.estado === 'ACTIVA').length;
  const medias   = alertas.filter(a => a.severidad === 'MEDIA'   && a.estado === 'ACTIVA').length;
  const total    = alertas.filter(a => a.estado === 'ACTIVA').length;

  const alertasFiltradas = alertas
    .filter(a => !filtro || a.tipo === filtro)
    .filter(a => !busqueda || a.titulo.toLowerCase().includes(busqueda.toLowerCase()) || a.medicamento.toLowerCase().includes(busqueda.toLowerCase()));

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
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: 'Inter, system-ui, sans-serif' }}>

      {/* HERO */}
      <div style={{
        background: 'linear-gradient(135deg, #064e3b 0%, #065f46 50%, #047857 100%)',
        padding: '32px 40px 28px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{ position:'absolute', top:-40, right:-40, width:200, height:200, borderRadius:'50%', background:'rgba(255,255,255,0.04)' }} />
        <div style={{ position:'absolute', bottom:-60, right:120, width:160, height:160, borderRadius:'50%', background:'rgba(255,255,255,0.03)' }} />

        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:16 }}>
          <div>
            <p style={{ fontSize:12, color:'rgba(255,255,255,0.6)', margin:'0 0 4px', textTransform:'uppercase', letterSpacing:'0.5px' }}>
              Monitoreo del sistema
            </p>
            <h1 style={{ fontSize:26, fontWeight:700, color:'white', margin:'0 0 20px', letterSpacing:'-0.5px' }}>
              Centro de Alertas
            </h1>
          </div>
          <button
            onClick={marcarTodas}
            style={{
              height:38, padding:'0 20px',
              background:'rgba(255,255,255,0.15)', backdropFilter:'blur(8px)',
              border:'1px solid rgba(255,255,255,0.3)',
              color:'white', borderRadius:8, fontSize:13, fontWeight:600,
              cursor:'pointer', whiteSpace:'nowrap',
              transition:'background 150ms ease',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.22)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
          >
            Marcar todas como atendidas
          </button>
        </div>

        {/* KPI chips */}
        <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
          {[
            { label:'Críticas',      value:criticas, color:'#fca5a5', dot:'#ef4444' },
            { label:'Altas',         value:altas,    color:'#fde68a', dot:'#f59e0b' },
            { label:'Medias',        value:medias,   color:'#86efac', dot:'#22c55e' },
            { label:'Total activas', value:total,    color:'white',   dot:'rgba(255,255,255,0.6)' },
          ].map(k => (
            <div key={k.label} style={{ background:'rgba(255,255,255,0.12)', borderRadius:10, padding:'10px 16px', backdropFilter:'blur(8px)', display:'flex', alignItems:'center', gap:10 }}>
              <div style={{ width:8, height:8, borderRadius:'50%', background:k.dot, flexShrink:0 }} />
              <div>
                <p style={{ fontSize:11, color:'rgba(255,255,255,0.65)', margin:'0 0 1px', textTransform:'uppercase', letterSpacing:'0.4px' }}>{k.label}</p>
                <p style={{ fontSize:22, fontWeight:700, color:k.color, margin:0, lineHeight:1 }}>{k.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CONTENT */}
      <div style={{ padding:'24px 40px' }}>

        {/* FILTROS + BUSQUEDA */}
        <div style={{ display:'flex', gap:12, marginBottom:20, alignItems:'center', flexWrap:'wrap' }}>

          {/* Buscador */}
          <div style={{ position:'relative', flex:'1', minWidth:200, maxWidth:340 }}>
            <svg style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'#94a3b8' }} width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M11 11l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <input
              type="text"
              placeholder="Buscar alerta o medicamento..."
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              style={{
                width:'100%', height:38, paddingLeft:36, paddingRight:12,
                border:'1px solid #e2e8f0', borderRadius:8, fontSize:13,
                background:'white', color:'#1e293b', boxSizing:'border-box',
                boxShadow:'0 1px 2px rgba(0,0,0,0.05)',
                outline:'none',
              }}
            />
          </div>

          {/* Tab filtros tipo Rallyest */}
          <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
            <button
              onClick={() => setFiltro('')}
              style={{
                display:'flex', alignItems:'center', gap:6,
                padding:'7px 14px', borderRadius:8, border:'1px solid',
                borderColor: !filtro ? '#065f46' : '#e2e8f0',
                background: !filtro ? '#065f46' : 'white',
                color: !filtro ? 'white' : '#64748b',
                fontSize:13, fontWeight: !filtro ? 600 : 400,
                cursor:'pointer', transition:'all 150ms ease',
              }}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <rect x="1" y="1" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/>
                <rect x="8" y="1" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/>
                <rect x="1" y="8" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/>
                <rect x="8" y="8" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/>
              </svg>
              Todas
            </button>
            {TIPOS.map(t => {
              const isActive = filtro === t;
              const tc = tipoColor[t];
              return (
                <button
                  key={t}
                  onClick={() => setFiltro(isActive ? '' : t)}
                  style={{
                    display:'flex', alignItems:'center', gap:6,
                    padding:'7px 14px', borderRadius:8, border:'1px solid',
                    borderColor: isActive ? tc.color : '#e2e8f0',
                    background: isActive ? tc.bg : 'white',
                    color: isActive ? tc.color : '#64748b',
                    fontSize:13, fontWeight: isActive ? 600 : 400,
                    cursor:'pointer', transition:'all 150ms ease',
                  }}
                >
                  <span style={{ color: isActive ? tc.color : '#94a3b8' }}>
                    {tipoIcon[t]}
                  </span>
                  {tipoLabels[t]}
                </button>
              );
            })}
          </div>

          <span style={{ marginLeft:'auto', fontSize:12, color:'#94a3b8' }}>
            {alertasFiltradas.length} resultado{alertasFiltradas.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* LISTA */}
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {loading ? (
            [...Array(5)].map((_, i) => (
              <div key={i} style={{
                background:'white', borderRadius:12,
                border:'1px solid #e2e8f0', padding:'16px 20px',
                height:72, animation:'pulse 1.5s ease infinite',
              }} />
            ))
          ) : alertasFiltradas.length === 0 ? (
            <div style={{
              background:'white', borderRadius:12, border:'1px solid #e2e8f0',
              padding:'60px 24px', textAlign:'center',
            }}>
              <div style={{ fontSize:32, marginBottom:8 }}>✓</div>
              <p style={{ fontSize:15, fontWeight:600, color:'#1e293b', margin:'0 0 4px' }}>Sin alertas</p>
              <p style={{ fontSize:13, color:'#94a3b8', margin:0 }}>No hay alertas con los filtros aplicados</p>
            </div>
          ) : alertasFiltradas.map(a => {
            const tc  = tipoColor[a.tipo];
            const sc  = sevColor[a.severidad];
            const dim = a.estado === 'ATENDIDA';
            return (
              <div
                key={a.id}
                style={{
                  background:'white', borderRadius:12,
                  border:'1px solid #e2e8f0',
                  boxShadow:'0 1px 3px rgba(0,0,0,0.05)',
                  padding:'14px 20px',
                  display:'flex', alignItems:'center', gap:16,
                  opacity: dim ? 0.55 : 1,
                  transition:'box-shadow 150ms ease',
                }}
                onMouseEnter={e => { if (!dim) (e.currentTarget as HTMLDivElement).style.boxShadow = '0 2px 8px rgba(0,0,0,0.09)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)'; }}
              >
                {/* Ícono tipo */}
                <div style={{
                  width:40, height:40, borderRadius:10, flexShrink:0,
                  background: tc.bg, color: tc.color,
                  display:'flex', alignItems:'center', justifyContent:'center',
                }}>
                  {tipoIcon[a.tipo]}
                </div>

                {/* Info */}
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ fontSize:14, fontWeight:600, color:'#1e293b', margin:'0 0 2px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                    {a.titulo}
                  </p>
                  <p style={{ fontSize:13, color:'#64748b', margin:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                    {a.medicamento}
                  </p>
                </div>

                {/* Badge tipo */}
                <span style={{
                  fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:20,
                  background: tc.bg, color: tc.color, whiteSpace:'nowrap', flexShrink:0,
                }}>
                  {tipoLabels[a.tipo]}
                </span>

                {/* Badge severidad */}
                <span style={{
                  fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:20,
                  background: sc.bg, color: sc.color, whiteSpace:'nowrap', flexShrink:0,
                }}>
                  {sc.label}
                </span>

                {/* Fecha */}
                <span style={{ fontSize:12, color:'#94a3b8', whiteSpace:'nowrap', flexShrink:0 }}>
                  {a.fecha}
                </span>

                {/* Estado */}
                <span style={{
                  fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:20,
                  background: a.estado === 'ACTIVA' ? '#fefce8' : '#f1f5f9',
                  color: a.estado === 'ACTIVA' ? '#ca8a04' : '#94a3b8',
                  whiteSpace:'nowrap', flexShrink:0,
                }}>
                  {a.estado === 'ACTIVA' ? 'Activa' : 'Atendida'}
                </span>

                {/* CTA */}
                <Link href={`/dashboard/alertas/${a.id}`} style={{ flexShrink:0 }}>
                  <button style={{
                    padding:'6px 14px', borderRadius:7,
                    background:'#f0fdf4', color:'#065f46',
                    border:'1px solid #bbf7d0',
                    fontSize:13, fontWeight:600, cursor:'pointer',
                    transition:'background 150ms ease',
                    whiteSpace:'nowrap',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#dcfce7')}
                  onMouseLeave={e => (e.currentTarget.style.background = '#f0fdf4')}
                  >
                    Ver detalle
                  </button>
                </Link>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        input:focus { outline: 2px solid #065f46; outline-offset: 1px; }
        @media (prefers-reduced-motion: reduce) {
          * { animation: none !important; transition: none !important; }
        }
      `}</style>
    </div>
  );
}

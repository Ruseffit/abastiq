'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

interface Medicamento {
  id: number;
  medicamentoId?: string;
  nombre: string;
  stockActual: number;
  unidadMedida?: string;
  lote?: string;
}

export default function MovimientoPage() {
  const router = useRouter();
  const [tipo, setTipo]             = useState<'entrada' | 'salida'>('entrada');
  const [busqueda, setBusqueda]     = useState('');
  const [todosMeds, setTodosMeds]   = useState<Medicamento[]>([]);
  const [seleccionado, setSel]      = useState<Medicamento | null>(null);
  const [cantidad, setCantidad]     = useState(0);
  const [fecha, setFecha]           = useState(new Date().toISOString().split('T')[0]);
  const [lote, setLote]             = useState('');
  const [proveedor, setProveedor]   = useState('');
  const [areaDestino, setArea]      = useState('');
  const [observaciones, setObs]     = useState('');
  const [responsable, setResp]      = useState('Usuario autenticado');
  const [loading, setLoading]       = useState(false);
  const [dropOpen, setDropOpen]     = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('abastiq_user');
      if (raw) {
        const u = JSON.parse(raw);
        if (u?.nombre) setResp(u.nombre);
      }
    } catch {}

    api.get('/inventario', { params: { size: 100 } })
      .then(r => {
        const lista = r.data?.data?.content ?? r.data?.content ?? r.data?.data ?? [];
        setTodosMeds(Array.isArray(lista) ? lista : []);
      })
      .catch(() => setTodosMeds([]));
  }, []);

  const medicamentos = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return todosMeds.slice(0, 15);
    return todosMeds.filter(m =>
      m.nombre.toLowerCase().includes(q) ||
      (m.medicamentoId && m.medicamentoId.toLowerCase().includes(q))
    ).slice(0, 15);
  }, [todosMeds, busqueda]);

  const stockResultante = seleccionado
    ? tipo === 'entrada'
      ? (seleccionado.stockActual ?? 0) + cantidad
      : (seleccionado.stockActual ?? 0) - cantidad
    : 0;

  const handleSubmit = async () => {
    if (!seleccionado || cantidad <= 0) return;
    if (tipo === 'salida' && stockResultante < 0) {
      alert('Stock insuficiente para realizar esta salida.');
      return;
    }
    setLoading(true);
    try {
      const detalleMotivo = [
        tipo === 'entrada' && proveedor ? `Proveedor: ${proveedor}` : '',
        tipo === 'salida' && areaDestino ? `Área destino: ${areaDestino}` : '',
        observaciones ? observaciones : '',
      ].filter(Boolean).join(' | ');

      await api.post('/inventario/movimiento', {
        idMedicamento: seleccionado.id,
        tipoMovimiento: tipo,
        cantidad,
        motivo: detalleMotivo || (tipo === 'entrada' ? 'Ingreso de stock' : 'Salida de stock'),
        numeroDocumento: lote || undefined,
      });
      router.push('/dashboard/inventario');
    } catch (err: any) {
      const msg = err?.response?.data?.error || err?.response?.data?.message || 'Error al registrar el movimiento';
      alert(msg);
    } finally {
      setLoading(false);
    }
  };
  const areas = ['Farmacia Principal', 'UCI', 'Quirófano', 'Almacén Central', 'Urgencias', 'Pediatría'];

  return (
    <div style={{ padding: '32px', fontFamily: 'var(--font-sans)' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-neutral-900)', marginBottom: '24px' }}>
        Registrar Movimiento de Stock
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '24px', alignItems: 'start' }}>
        <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', padding: '28px' }}>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--color-neutral-700)', marginBottom: '8px' }}>
              Tipo de Movimiento
            </label>
            <div style={{ display: 'inline-flex', border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px', overflow: 'hidden' }}>
              {(['entrada', 'salida'] as const).map(t => (
                <button key={t} type="button" onClick={() => setTipo(t)}
                  style={{ padding: '8px 28px', border: 'none', background: tipo === t ? 'var(--color-primary)' : 'white', color: tipo === t ? 'white' : 'var(--color-neutral-700)', cursor: 'pointer', fontSize: '14px', fontWeight: 600 }}>
                  {t === 'entrada' ? 'Entrada' : 'Salida'}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 160px 160px', gap: '16px', marginBottom: '16px' }}>
            <div style={{ position: 'relative' }}>
              <label style={labelStyle}>Medicamento</label>
              <input value={seleccionado ? `${seleccionado.nombre}` : busqueda}
                onChange={e => { setBusqueda(e.target.value); setSel(null); setDropOpen(true); }}
                onFocus={() => setDropOpen(true)}
                placeholder="Buscar medicamento real..."
                style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }} />
              {dropOpen && medicamentos.length > 0 && (
                <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px', zIndex: 50, maxHeight: '200px', overflowY: 'auto', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
                  {medicamentos.map(m => (
                    <div key={m.id} onClick={() => { setSel(m); setBusqueda(m.nombre); if (m.lote && !lote) setLote(m.lote); setDropOpen(false); }}
                      style={{ padding: '10px 14px', cursor: 'pointer', fontSize: '13px', borderBottom: '0.5px solid var(--color-neutral-300)', display: 'flex', justifyContent: 'space-between' }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'var(--color-primary-muted)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'white')}>
                      <span>{m.nombre}</span>
                      <span style={{ color: '#6b7280', fontSize: '12px' }}>Stock: {m.stockActual ?? 0}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label style={labelStyle}>Cantidad</label>
              <div style={{ display: 'flex', alignItems: 'center', border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px', overflow: 'hidden' }}>
                <button type="button" onClick={() => setCantidad(c => Math.max(0, c - 1))}
                  style={{ padding: '0 12px', height: '40px', background: 'var(--color-surface-alt)', border: 'none', cursor: 'pointer', fontSize: '18px' }}>−</button>
                <input type="number" value={cantidad} onChange={e => setCantidad(Math.max(0, Number(e.target.value)))}
                  style={{ flex: 1, border: 'none', textAlign: 'center', fontSize: '14px', height: '40px', outline: 'none' }} />
                <button type="button" onClick={() => setCantidad(c => c + 1)}
                  style={{ padding: '0 12px', height: '40px', background: 'var(--color-surface-alt)', border: 'none', cursor: 'pointer', fontSize: '18px' }}>+</button>
              </div>
            </div>

            <div>
              <label style={labelStyle}>Fecha</label>
              <input type="date" value={fecha} onChange={e => setFecha(e.target.value)} style={inputStyle} />
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Lote / N° Documento</label>
            <input value={lote} onChange={e => setLote(e.target.value)} placeholder="Ej. LOTE-2026-01" style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div style={{ opacity: tipo === 'entrada' ? 1 : 0.4 }}>
              <label style={labelStyle}>Proveedor</label>
              <input value={proveedor} onChange={e => setProveedor(e.target.value)}
                disabled={tipo !== 'entrada'} placeholder="Proveedor"
                style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div style={{ opacity: tipo === 'salida' ? 1 : 0.4 }}>
              <label style={labelStyle}>Área Destino</label>
              <select value={areaDestino} onChange={e => setArea(e.target.value)}
                disabled={tipo !== 'salida'}
                style={{ ...inputStyle, width: '100%', boxSizing: 'border-box', background: 'white' }}>
                <option value="">Área Destino</option>
                {areas.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Responsable</label>
            <input value={responsable} style={{ ...inputStyle, width: '100%', boxSizing: 'border-box', background: 'var(--color-surface-alt)' }} readOnly />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={labelStyle}>Observaciones</label>
            <textarea value={observaciones} onChange={e => setObs(e.target.value)} rows={3}
              style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px', fontSize: '14px', resize: 'vertical', outline: 'none', fontFamily: 'var(--font-sans)' }} />
          </div>

          <button type="button" onClick={handleSubmit} disabled={loading || !seleccionado || cantidad <= 0}
            style={{ width: '100%', height: '44px', background: loading || !seleccionado || cantidad <= 0 ? '#aaa' : 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '15px', fontWeight: 600, cursor: loading || !seleccionado || cantidad <= 0 ? 'not-allowed' : 'pointer' }}>
            {loading ? 'Registrando...' : 'Registrar movimiento'}
          </button>
        </div>

        <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', padding: '28px', textAlign: 'center' }}>
          <p style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-neutral-900)', marginBottom: '20px' }}>Resumen de Stock</p>
          <p style={{ fontSize: '13px', color: 'var(--color-neutral-500)', marginBottom: '4px' }}>Stock Actual</p>
          <p style={{ fontSize: '36px', fontWeight: 700, color: 'var(--color-neutral-900)', marginBottom: '4px' }}>
            {seleccionado ? (seleccionado.stockActual ?? 0) : '—'}
          </p>
          <p style={{ fontSize: '13px', color: 'var(--color-neutral-500)', marginBottom: '20px' }}>
            {seleccionado?.unidadMedida ?? 'Unidades'}
          </p>

          {seleccionado && cantidad > 0 && (
            <>
              <p style={{ fontSize: '14px', fontWeight: 600, color: tipo === 'entrada' ? 'var(--color-success)' : 'var(--color-danger)', marginBottom: '8px' }}>
                {tipo === 'entrada' ? `Entrada de: +${cantidad}` : `Salida de: -${cantidad}`}
              </p>
              <p style={{ fontSize: '13px', color: 'var(--color-neutral-500)', marginBottom: '4px', marginTop: '16px' }}>Stock Resultante</p>
              <p style={{ fontSize: '36px', fontWeight: 700, color: stockResultante < 0 ? 'var(--color-danger)' : 'var(--color-neutral-900)', marginBottom: '4px' }}>
                {stockResultante}
              </p>
              <p style={{ fontSize: '13px', color: 'var(--color-neutral-500)' }}>{seleccionado.unidadMedida ?? 'Unidades'}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: '13px', fontWeight: 600,
  color: 'var(--color-neutral-700)', marginBottom: '6px',
};
const inputStyle: React.CSSProperties = {
  height: '40px', padding: '0 12px',
  border: '0.5px solid var(--color-neutral-300)',
  borderRadius: '8px', fontSize: '14px', outline: 'none',
};
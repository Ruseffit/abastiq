'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

interface LineaPedido {
  medicamentoId: number;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
}

interface MedicamentoOpcion {
  id: number;
  nombre: string;
  precioUnitario: number;
}

const PROVEEDORES = [
  { id: 7, nombre: 'Distribuidora Farma Andina SAC' },
];

const MEDS_FALLBACK: MedicamentoOpcion[] = [
  { id: 1, nombre: 'Paracetamol 500mg', precioUnitario: 0.50 },
  { id: 2, nombre: 'Amoxicilina 1g', precioUnitario: 1.20 },
  { id: 3, nombre: 'Ibuprofeno 600mg', precioUnitario: 0.80 },
  { id: 4, nombre: 'Omeprazol 20mg', precioUnitario: 0.65 },
];

export default function NuevoPedidoPage() {
  const router = useRouter();
  const [paso, setPaso]                       = useState(1);
  const [proveedorId, setProveedorId]         = useState<number | null>(null);
  const [proveedorNombre, setProveedorNombre] = useState('');
  const [fechaEst, setFechaEst]               = useState('');
  const [medicamentos, setMedicamentos]       = useState<MedicamentoOpcion[]>(MEDS_FALLBACK);
  const [lineas, setLineas]                   = useState<LineaPedido[]>([]);
  const [medSelectedId, setMedSelectedId]     = useState<number | ''>('');
  const [cantNew, setCantNew]                 = useState('');
  const [precioNew, setPrecioNew]             = useState('');
  const [observaciones, setObs]               = useState('');
  const [loading, setLoading]                 = useState(false);
  const [error, setError]                     = useState('');

  useEffect(() => {
    api.get('/inventario', { params: { size: 100 } })
      .then(r => {
        const items = r.data?.content || r.data?.data?.content || r.data || [];
        if (Array.isArray(items) && items.length > 0) {
          const mapeados = items.map((m: any) => ({
            id: Number(m.id || m.medicamento?.id),
            nombre: m.nombre || m.medicamento?.nombre || `Medicamento #${m.id}`,
            precioUnitario: Number(m.precioUnitario || m.medicamento?.precioUnitario || 1.0),
          })).filter((m: MedicamentoOpcion) => m.id);
          if (mapeados.length > 0) setMedicamentos(mapeados);
        }
      })
      .catch(() => {});
  }, []);

  const paso1Valido = Boolean(proveedorId && fechaEst);
  const paso2Valido = lineas.length > 0;
  const total = lineas.reduce((s, l) => s + l.cantidad * l.precioUnitario, 0);

  const handleSelectMed = (idStr: string) => {
    const id = Number(idStr);
    setMedSelectedId(id || '');
    const found = medicamentos.find(m => m.id === id);
    if (found) {
      setPrecioNew(found.precioUnitario.toString());
    } else {
      setPrecioNew('');
    }
  };

  const agregarLinea = () => {
    if (!medSelectedId) { setError('Selecciona un medicamento de la lista'); return; }
    const med = medicamentos.find(m => m.id === Number(medSelectedId));
    if (!med) { setError('Medicamento no válido'); return; }
    if (!cantNew || Number(cantNew) <= 0) { setError('Ingresa una cantidad mayor a 0'); return; }
    if (!precioNew || Number(precioNew) <= 0) { setError('Ingresa un precio unitario válido'); return; }
    if (lineas.some(l => l.medicamentoId === med.id)) { setError('Este medicamento ya está en la lista'); return; }

    setError('');
    setLineas(prev => [
      ...prev,
      { medicamentoId: med.id, nombre: med.nombre, cantidad: Number(cantNew), precioUnitario: Number(precioNew) },
    ]);
    setMedSelectedId('');
    setCantNew('');
    setPrecioNew('');
  };

  const quitarLinea = (id: number) => {
    setLineas(prev => prev.filter(l => l.medicamentoId !== id));
    setError('');
  };

  const irAPaso2 = () => {
    if (!proveedorId) { setError('Debes seleccionar un proveedor antes de continuar'); return; }
    if (!fechaEst)    { setError('Debes seleccionar la fecha estimada de entrega'); return; }
    setError('');
    setPaso(2);
  };

  const irAPaso3 = () => {
    if (lineas.length === 0) { setError('Debes agregar al menos un medicamento antes de continuar'); return; }
    setError('');
    setPaso(3);
  };

  const handleEnviar = async (estado: 'borrador' | 'enviado') => {
    if (!paso1Valido || !paso2Valido) {
      setError('Completa todos los pasos requeridos antes de guardar.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await api.post('/pedidos', {
        proveedorId,
        detalles: lineas.map(l => ({ idMedicamento: l.medicamentoId, cantidad: l.cantidad })),
        observaciones: observaciones.trim() || null,
        fechaEstimada: fechaEst,
        estado,
      });
      router.push('/dashboard/pedidos');
      router.refresh();
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.response?.data?.error || 'Error al guardar el pedido en el servidor');
    } finally {
      setLoading(false);
    }
  };

  const pasos = ['Paso 1: Proveedor', 'Paso 2: Medicamentos', 'Paso 3: Resumen'];

  return (
    <div style={{ padding: '32px', fontFamily: 'var(--font-sans)' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-neutral-900)', marginBottom: '28px' }}>
        Crear Nuevo Pedido
      </h1>

      {/* Stepper */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '32px', gap: 0 }}>
        {pasos.map((p, i) => {
          const n = i + 1;
          const done = paso > n;
          const curr = paso === n;
          return (
            <React.Fragment key={p}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: done || curr ? 'var(--color-primary)' : 'var(--color-neutral-300)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 600, flexShrink: 0 }}>
                  {done ? '✓' : n}
                </div>
                <span style={{ fontSize: '14px', fontWeight: curr ? 600 : 400, color: curr ? 'var(--color-neutral-900)' : 'var(--color-neutral-500)' }}>{p}</span>
              </div>
              {i < pasos.length - 1 && <div style={{ flex: 1, height: '1.5px', background: paso > n ? 'var(--color-primary)' : 'var(--color-neutral-300)', margin: '0 12px' }} />}
            </React.Fragment>
          );
        })}
      </div>

      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '8px', padding: '10px 16px', marginBottom: '16px', fontSize: '14px', color: '#dc2626' }}>
          {error}
        </div>
      )}

      {/* PASO 1 */}
      {paso === 1 && (
        <div style={cardStyle}>
          <h2 style={stepTitle}>Seleccionar Proveedor y Fecha</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
            <div>
              <label style={labelStyle}>Proveedor *</label>
              <select
                value={proveedorId ?? ''}
                onChange={e => {
                  const id = Number(e.target.value);
                  setProveedorId(id || null);
                  setProveedorNombre(PROVEEDORES.find(p => p.id === id)?.nombre ?? '');
                  setError('');
                }}
                style={{ ...inputStyle, width: '100%', boxSizing: 'border-box', background: 'white' }}
              >
                <option value="">Seleccionar proveedor...</option>
                {PROVEEDORES.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Fecha Estimada de Entrega *</label>
              <input
                type="date"
                value={fechaEst}
                onChange={e => { setFechaEst(e.target.value); setError(''); }}
                min={new Date().toISOString().split('T')[0]}
                style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }}
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={irAPaso2}
              disabled={!paso1Valido}
              style={{
                padding: '10px 28px',
                background: paso1Valido ? 'var(--color-primary)' : '#cbd5e1',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: paso1Valido ? 'pointer' : 'not-allowed',
              }}
            >
              Siguiente →
            </button>
            <button onClick={() => router.back()} style={{ padding: '10px 20px', background: 'white', color: 'var(--color-neutral-700)', border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px', fontSize: '14px', cursor: 'pointer' }}>
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* PASO 2 */}
      {paso === 2 && (
        <div style={cardStyle}>
          <h2 style={stepTitle}>Agregar Medicamentos</h2>
          <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Medicamento *</label>
              <select
                value={medSelectedId}
                onChange={e => handleSelectMed(e.target.value)}
                style={{ ...inputStyle, width: '100%', boxSizing: 'border-box', background: 'white' }}
              >
                <option value="">Seleccionar medicamento...</option>
                {medicamentos.map(m => (
                  <option key={m.id} value={m.id}>{m.nombre} (S/ {m.precioUnitario.toFixed(2)})</option>
                ))}
              </select>
            </div>
            <div style={{ width: '140px' }}>
              <label style={labelStyle}>Cantidad *</label>
              <input
                value={cantNew}
                onChange={e => setCantNew(e.target.value)}
                type="number"
                min="1"
                placeholder="0"
                style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ width: '160px' }}>
              <label style={labelStyle}>Precio Unitario (S/)</label>
              <input
                value={precioNew}
                onChange={e => setPrecioNew(e.target.value)}
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }}
              />
            </div>
            <button onClick={agregarLinea} style={{ height: '40px', padding: '0 20px', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', flexShrink: 0 }}>
              Agregar
            </button>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '24px' }}>
            <thead>
              <tr style={{ borderBottom: '0.5px solid var(--color-neutral-300)', background: 'var(--color-surface-alt)' }}>
                {['Medicamento', 'Cantidad', 'Precio Unitario', 'Subtotal', 'Acción'].map(h => (
                  <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: 'var(--color-primary)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lineas.length === 0 ? (
                <tr><td colSpan={5} style={{ padding: '24px', textAlign: 'center', color: 'var(--color-neutral-500)', fontSize: '14px' }}>No hay medicamentos agregados</td></tr>
              ) : lineas.map((l) => (
                <tr key={l.medicamentoId} style={{ borderBottom: '0.5px solid var(--color-neutral-300)' }}>
                  <td style={{ padding: '12px', fontSize: '14px' }}>{l.nombre}</td>
                  <td style={{ padding: '12px', fontSize: '14px', color: 'var(--color-primary)', fontWeight: 600 }}>{l.cantidad}</td>
                  <td style={{ padding: '12px', fontSize: '14px' }}>S/ {l.precioUnitario.toFixed(2)}</td>
                  <td style={{ padding: '12px', fontSize: '14px', fontWeight: 600 }}>S/ {(l.cantidad * l.precioUnitario).toFixed(2)}</td>
                  <td style={{ padding: '12px' }}>
                    <button
                      type="button"
                      onClick={() => quitarLinea(l.medicamentoId)}
                      title="Eliminar medicamento"
                      style={{ background: '#fee2e2', border: 'none', borderRadius: '6px', cursor: 'pointer', color: '#dc2626', fontSize: '13px', fontWeight: 600, padding: '6px 10px' }}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button onClick={() => { setError(''); setPaso(1); }} style={{ padding: '10px 20px', background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px', fontSize: '14px', cursor: 'pointer' }}>
              ← Atrás
            </button>
            <button
              onClick={irAPaso3}
              disabled={!paso2Valido}
              style={{
                padding: '10px 28px',
                background: paso2Valido ? 'var(--color-primary)' : '#cbd5e1',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: paso2Valido ? 'pointer' : 'not-allowed',
              }}
            >
              Siguiente →
            </button>
          </div>
        </div>
      )}

      {/* PASO 3 */}
      {paso === 3 && (
        <div style={cardStyle}>
          <h2 style={stepTitle}>Resumen del Pedido</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
            <div style={{ background: 'var(--color-surface-alt)', borderRadius: '8px', padding: '12px' }}>
              <p style={{ fontSize: '12px', color: 'var(--color-neutral-500)', marginBottom: '4px' }}>Proveedor</p>
              <p style={{ fontSize: '14px', fontWeight: 600 }}>{proveedorNombre}</p>
            </div>
            <div style={{ background: 'var(--color-surface-alt)', borderRadius: '8px', padding: '12px' }}>
              <p style={{ fontSize: '12px', color: 'var(--color-neutral-500)', marginBottom: '4px' }}>Fecha estimada</p>
              <p style={{ fontSize: '14px', fontWeight: 600 }}>{fechaEst}</p>
            </div>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '16px' }}>
            <thead>
              <tr style={{ background: 'var(--color-surface-alt)', borderBottom: '0.5px solid var(--color-neutral-300)' }}>
                {['Medicamento', 'Cantidad', 'P. Unitario', 'Subtotal'].map(h => (
                  <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: 'var(--color-primary)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lineas.map((l) => (
                <tr key={l.medicamentoId} style={{ borderBottom: '0.5px solid var(--color-neutral-300)' }}>
                  <td style={{ padding: '10px 12px', fontSize: '14px' }}>{l.nombre}</td>
                  <td style={{ padding: '10px 12px', fontSize: '14px', color: 'var(--color-primary)', fontWeight: 600 }}>{l.cantidad}</td>
                  <td style={{ padding: '10px 12px', fontSize: '14px' }}>S/ {l.precioUnitario.toFixed(2)}</td>
                  <td style={{ padding: '10px 12px', fontSize: '14px', fontWeight: 600 }}>S/ {(l.cantidad * l.precioUnitario).toFixed(2)}</td>
                </tr>
              ))}
              <tr style={{ borderTop: '2px solid var(--color-neutral-300)', background: 'var(--color-surface-alt)' }}>
                <td colSpan={3} style={{ padding: '10px 12px', fontSize: '14px', fontWeight: 700, textAlign: 'right' }}>Total:</td>
                <td style={{ padding: '10px 12px', fontSize: '16px', fontWeight: 700, color: 'var(--color-primary)' }}>S/ {total.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>

          <div style={{ marginBottom: '24px' }}>
            <label style={labelStyle}>Observaciones</label>
            <textarea value={observaciones} onChange={e => setObs(e.target.value)} rows={3} placeholder="Notas adicionales para el proveedor..."
              style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px', fontSize: '14px', resize: 'vertical', outline: 'none', fontFamily: 'var(--font-sans)' }} />
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button onClick={() => { setError(''); setPaso(2); }} disabled={loading} style={{ padding: '10px 20px', background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px', fontSize: '14px', cursor: 'pointer' }}>
              ← Atrás
            </button>
            <button onClick={() => handleEnviar('borrador')} disabled={loading}
              style={{ padding: '10px 20px', background: 'white', color: 'var(--color-neutral-700)', border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1 }}>
              {loading ? 'Procesando...' : 'Guardar borrador'}
            </button>
            <button onClick={() => handleEnviar('enviado')} disabled={loading}
              style={{ padding: '10px 28px', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1 }}>
              {loading ? 'Enviando...' : 'Enviar pedido'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const cardStyle: React.CSSProperties = { background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', padding: '28px' };
const stepTitle: React.CSSProperties = { fontSize: '18px', fontWeight: 700, color: 'var(--color-neutral-900)', marginBottom: '20px' };
const labelStyle: React.CSSProperties = { display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--color-neutral-700)', marginBottom: '6px' };
const inputStyle: React.CSSProperties = { height: '40px', padding: '0 12px', border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px', fontSize: '14px', outline: 'none' };
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/Badge';
import api from '@/lib/api';

type Urgencia = 'NORMAL' | 'URGENTE' | 'CRITICA';

interface MedDisponibilidad { id: number; nombre: string; stockActual: number; stockMinimo: number; unidad: string; }

const MEDS_MOCK: MedDisponibilidad[] = [
  { id: 1, nombre: 'Paracetamol 500mg', stockActual: 250, stockMinimo: 100, unidad: 'Tabletas' },
  { id: 2, nombre: 'Amoxicilina 1g',    stockActual: 45,  stockMinimo: 50,  unidad: 'Tabletas' },
  { id: 3, nombre: 'Ibuprofeno 600mg',  stockActual: 15,  stockMinimo: 50,  unidad: 'Tabletas' },
  { id: 4, nombre: 'Insulina Glargina', stockActual: 0,   stockMinimo: 20,  unidad: 'Unidades' },
];

const getDisponibilidad = (m: MedDisponibilidad) => {
  if (m.stockActual === 0)             return { label: 'Agotado',   variante: 'danger'   as const };
  if (m.stockActual <= m.stockMinimo)  return { label: 'Limitado',  variante: 'warning'  as const };
  return                                       { label: 'Disponible', variante: 'success' as const };
};

export default function NuevaSolicitudPage() {
  const router       = useRouter();
  const [paciente, setPaciente]     = useState('');
  const [medSearch, setMedSearch]   = useState('');
  const [medSel, setMedSel]         = useState<MedDisponibilidad | null>(null);
  const [dropOpen, setDropOpen]     = useState(false);
  const [cantidad, setCantidad]     = useState(1);
  const [urgencia, setUrgencia]     = useState<Urgencia>('NORMAL');
  const [diagnostico, setDiag]      = useState('');
  const [observaciones, setObs]     = useState('');
  const [fechaReq, setFechaReq]     = useState('');
  const [loading, setLoading]       = useState(false);

  const medsFiltrados = MEDS_MOCK.filter(m => m.nombre.toLowerCase().includes(medSearch.toLowerCase()));
  const disponibilidad = medSel ? getDisponibilidad(medSel) : null;

  const handleSubmit = async () => {
    if (!medSel || !paciente) return;
    setLoading(true);
    try {
      await api.post('/solicitudes', { nombrePaciente: paciente, idMedicamento: medSel.id, cantidad, urgencia, diagnostico, observaciones, fechaRequerida: fechaReq });
      router.push('/dashboard/solicitudes');
    } catch {
      alert('Error al enviar la solicitud');
    } finally {
      setLoading(false);
    }
  };

  const urgencias: { value: Urgencia; label: string; color: string }[] = [
    { value: 'NORMAL',   label: 'Normal',   color: '#1D4ED8' },
    { value: 'URGENTE',  label: 'Urgente',  color: '#B45309' },
    { value: 'CRITICA',  label: 'CrÃ­tica',  color: '#B91C1C' },
  ];

  return (
    <div style={{ padding: '32px', fontFamily: 'var(--font-sans)' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-neutral-900)', marginBottom: '24px' }}>
        Crear Solicitud de Medicamento
      </h1>

      <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', padding: '28px', maxWidth: '800px' }}>

        {/* Paciente */}
        <div style={{ marginBottom: '20px' }}>
          <label style={labelStyle}>Paciente (nombre o ID)</label>
          <input value={paciente} onChange={e => setPaciente(e.target.value)} placeholder="Nombre o ID del paciente"
            style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }} />
        </div>

        {/* Medicamento autocomplete */}
        <div style={{ marginBottom: '20px' }}>
          <label style={labelStyle}>Medicamento</label>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '10px', top: '12px', color: 'var(--color-neutral-500)' }}>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5"/><path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
            </span>
            <input value={medSel ? medSel.nombre : medSearch}
              onChange={e => { setMedSearch(e.target.value); setMedSel(null); setDropOpen(true); }}
              onFocus={() => setDropOpen(true)}
              placeholder="Buscar medicamento..."
              style={{ ...inputStyle, width: '100%', boxSizing: 'border-box', paddingLeft: '28px' }} />
            {dropOpen && medsFiltrados.length > 0 && (
              <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px', zIndex: 50, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
                {medsFiltrados.map(m => {
                  const disp = getDisponibilidad(m);
                  return (
                    <div key={m.id} onClick={() => { setMedSel(m); setMedSearch(m.nombre); setDropOpen(false); }}
                      style={{ padding: '10px 14px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '0.5px solid var(--color-neutral-300)', fontSize: '14px' }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'var(--color-primary-muted)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'white')}>
                      <span>{m.nombre}</span>
                      <Badge variante={disp.variante}>{disp.label}</Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Preview disponibilidad */}
          {medSel && disponibilidad && (
            <div style={{ marginTop: '10px', background: 'var(--color-surface-alt)', borderRadius: '8px', padding: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '13px', color: 'var(--color-neutral-700)' }}>Stock actual: <strong>{medSel.stockActual} {medSel.unidad}</strong></span>
              <span style={{ fontSize: '13px', color: 'var(--color-neutral-500)' }}>MÃ­nimo: {medSel.stockMinimo}</span>
              <Badge variante={disponibilidad.variante}>{disponibilidad.label}</Badge>
            </div>
          )}
        </div>

        {/* Cantidad + urgencia + fecha */}
        <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr 200px', gap: '16px', marginBottom: '20px' }}>
          <div>
            <label style={labelStyle}>Cantidad</label>
            <input type="number" value={cantidad} onChange={e => setCantidad(Number(e.target.value))} min={1}
              style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }} />
          </div>
          <div>
            <label style={labelStyle}>Urgencia</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {urgencias.map(u => (
                <button key={u.value} onClick={() => setUrgencia(u.value)}
                  style={{ flex: 1, height: '40px', border: `1.5px solid ${urgencia === u.value ? u.color : 'var(--color-neutral-300)'}`, borderRadius: '8px', background: urgencia === u.value ? u.color : 'white', color: urgencia === u.value ? 'white' : 'var(--color-neutral-700)', fontSize: '13px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s' }}>
                  {u.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label style={labelStyle}>Fecha Requerida</label>
            <input type="date" value={fechaReq} onChange={e => setFechaReq(e.target.value)}
              style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }} />
          </div>
        </div>

        {/* DiagnÃ³stico */}
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>DiagnÃ³stico relacionado</label>
          <input value={diagnostico} onChange={e => setDiag(e.target.value)} placeholder="DiagnÃ³stico o cÃ³digo CIE-10"
            style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }} />
        </div>

        {/* Observaciones */}
        <div style={{ marginBottom: '28px' }}>
          <label style={labelStyle}>Observaciones</label>
          <textarea value={observaciones} onChange={e => setObs(e.target.value)} rows={3}
            style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px', fontSize: '14px', resize: 'vertical', outline: 'none', fontFamily: 'var(--font-sans)' }} />
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={handleSubmit} disabled={loading || !medSel || !paciente}
            style={{ padding: '10px 28px', background: loading || !medSel || !paciente ? '#aaa' : 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: loading || !medSel || !paciente ? 'not-allowed' : 'pointer' }}>
            {loading ? 'Enviando...' : 'Enviar solicitud'}
          </button>
          <button onClick={() => router.back()}
            style={{ padding: '10px 20px', background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', color: 'var(--color-neutral-700)' }}>
            Cancelar
          </button>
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

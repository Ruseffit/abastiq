'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

const CATEGORIAS = [
  'Antibiótico', 'Analgésico', 'Antiinflamatorio', 'Antihipertensivo',
  'Antidiabético', 'Vitaminas y suplementos', 'Antiparasitario',
  'Antifúngico', 'Cardiovascular', 'Respiratorio', 'Otro'
];

const UNIDADES = ['unidades', 'cajas', 'frascos', 'ampollas', 'blísteres', 'sobres'];

export default function NuevoProductoPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    nombre: '', descripcion: '', categoria: '', codigoMedicamento: '',
    precioUnitario: '', stockDisponible: '', unidadMedida: 'unidades',
  });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const set = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }));

  async function handleSubmit() {
    if (!form.nombre || !form.precioUnitario || !form.stockDisponible || !form.unidadMedida) {
      setError('Nombre, precio, stock y unidad son obligatorios.'); return;
    }
    setError(''); setCargando(true);
    try {
      await api.post('/catalogo', {
        nombre: form.nombre,
        descripcion: form.descripcion || null,
        categoria: form.categoria || null,
        codigoMedicamento: form.codigoMedicamento || null,
        precioUnitario: parseFloat(form.precioUnitario),
        stockDisponible: parseInt(form.stockDisponible),
        unidadMedida: form.unidadMedida,
      });
      router.push('/dashboard/proveedor/catalogo');
    } catch {
      setError('Error al registrar el producto. Intenta de nuevo.');
    } finally {
      setCargando(false);
    }
  }

  return (
    <div style={{ padding: '32px', fontFamily: 'var(--font-sans)', maxWidth: '640px' }}>
      <button onClick={() => router.back()} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-primary)', fontSize: '14px', marginBottom: '16px' }}>
        ← Volver
      </button>
      <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-neutral-900)', marginBottom: '24px' }}>
        Registrar Producto
      </h1>

      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '8px', padding: '12px 16px', marginBottom: '20px', fontSize: '14px', color: '#dc2626' }}>
          {error}
        </div>
      )}

      <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

        <Campo label="Nombre del producto *" >
          <input value={form.nombre} onChange={e => set('nombre', e.target.value)}
            placeholder="Ej: Paracetamol 500mg" style={inputStyle} />
        </Campo>

        <Campo label="Descripción">
          <textarea value={form.descripcion} onChange={e => set('descripcion', e.target.value)}
            placeholder="Descripción opcional del producto" rows={3}
            style={{ ...inputStyle, height: 'auto', resize: 'vertical' }} />
        </Campo>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <Campo label="Categoría">
            <select value={form.categoria} onChange={e => set('categoria', e.target.value)} style={inputStyle}>
              <option value="">Seleccionar...</option>
              {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </Campo>

          <Campo label="Código de medicamento">
            <input value={form.codigoMedicamento} onChange={e => set('codigoMedicamento', e.target.value)}
              placeholder="Ej: DIG-029" style={inputStyle} />
          </Campo>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
          <Campo label="Precio unitario (S/) *">
            <input type="number" min="0.01" step="0.01" value={form.precioUnitario}
              onChange={e => set('precioUnitario', e.target.value)}
              placeholder="0.00" style={inputStyle} />
          </Campo>

          <Campo label="Stock disponible *">
            <input type="number" min="0" value={form.stockDisponible}
              onChange={e => set('stockDisponible', e.target.value)}
              placeholder="0" style={inputStyle} />
          </Campo>

          <Campo label="Unidad de medida *">
            <select value={form.unidadMedida} onChange={e => set('unidadMedida', e.target.value)} style={inputStyle}>
              {UNIDADES.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </Campo>
        </div>

        <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
          <button onClick={() => router.back()}
            style={{ flex: 1, padding: '11px', background: 'white', border: '1px solid var(--color-neutral-300)', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
            Cancelar
          </button>
          <button onClick={handleSubmit} disabled={cargando}
            style={{ flex: 2, padding: '11px', background: cargando ? '#86efac' : 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: cargando ? 'not-allowed' : 'pointer' }}>
            {cargando ? 'Registrando...' : 'Registrar producto'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Campo({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-neutral-700)' }}>{label}</label>
      {children}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '9px 12px', border: '1px solid var(--color-neutral-300)',
  borderRadius: '8px', fontSize: '14px', fontFamily: 'var(--font-sans)',
  outline: 'none', boxSizing: 'border-box', background: 'white',
};
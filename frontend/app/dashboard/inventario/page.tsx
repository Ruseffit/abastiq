'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import api from '@/lib/api';

interface Medicamento {
  id: number;
  nombre: string;
  categoria: string;
  stockActual: number;
  stockMinimo: number;
  unidad: string;
  estado: 'DISPONIBLE' | 'CRITICO' | 'AGOTADO';
}

interface PageData {
  content: Medicamento[];
  totalPages: number;
  totalElements: number;
  number: number;
}

const estadoBadge = (estado: string) => {
  if (estado === 'DISPONIBLE') return <Badge variante="success">Disponible</Badge>;
  if (estado === 'CRITICO')    return <Badge variante="warning">Crítico</Badge>;
  return <Badge variante="neutral">Agotado</Badge>;
};

const MOCK: Medicamento[] = [
  { id: 1, nombre: 'Paracetamol 500mg',  categoria: 'Analgésicos',       stockActual: 250, stockMinimo: 100, unidad: 'Tabletas', estado: 'DISPONIBLE' },
  { id: 2, nombre: 'Amoxicilina 1g',     categoria: 'Antibióticos',      stockActual: 45,  stockMinimo: 50,  unidad: 'Tabletas', estado: 'CRITICO'    },
  { id: 3, nombre: 'Ibuprofeno 600mg',   categoria: 'Antiinflamatorios', stockActual: 15,  stockMinimo: 50,  unidad: 'Tabletas', estado: 'CRITICO'    },
  { id: 4, nombre: 'Omeprazol 20mg',     categoria: 'Gastrointestinal',  stockActual: 300, stockMinimo: 150, unidad: 'Cápsulas', estado: 'DISPONIBLE' },
  { id: 5, nombre: 'Insulina Glargina',  categoria: 'Endocrinología',    stockActual: 0,   stockMinimo: 20,  unidad: 'Unidades', estado: 'AGOTADO'    },
  { id: 6, nombre: 'Paracetamol Jarabe', categoria: 'Analgésicos',       stockActual: 120, stockMinimo: 80,  unidad: 'mL',       estado: 'DISPONIBLE' },
];

export default function InventarioPage() {
  const [data, setData]       = useState<Medicamento[]>(MOCK);
  const [buscar, setBuscar]   = useState('');
  const [categoria, setCat]   = useState('');
  const [estado, setEstado]   = useState('');
  const [page, setPage]       = useState(0);
  const [total, setTotal]     = useState(1);
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<PageData>('/inventario', {
        params: { page, size: 20, buscar, categoria, estado },
      });
      setData(res.data.data?.content ?? res.data.data ?? []);
      setTotal(res.data.data?.totalPages ?? 1);
    } catch {
      setData(MOCK);
      setTotal(1);
    } finally {
      setLoading(false);
    }
  }, [page, buscar, categoria, estado]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtrados = data.filter(m => {
    const q = buscar.toLowerCase();
    const matchNombre = m.nombre.toLowerCase().includes(q);
    const matchCat    = !categoria || m.categoria === categoria;
    const matchEst    = !estado    || m.estado    === estado;
    return matchNombre && matchCat && matchEst;
  });

  const categorias = [...new Set(MOCK.map(m => m.categoria))];

  return (
    <div style={{ padding: '32px', fontFamily: 'var(--font-sans)' }}>
      {/* Barra superior */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '220px' }}>
          <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-neutral-500)' }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5"/><path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
          </span>
          <input
            value={buscar}
            onChange={e => setBuscar(e.target.value)}
            placeholder="Buscar medicamento..."
            style={{ width: '100%', paddingLeft: '36px', paddingRight: '12px', height: '40px', border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }}
          />
        </div>
        <select value={categoria} onChange={e => setCat(e.target.value)}
          style={{ height: '40px', padding: '0 12px', border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px', fontSize: '14px', background: 'white', minWidth: '140px' }}>
          <option value="">Categoría</option>
          {categorias.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={estado} onChange={e => setEstado(e.target.value)}
          style={{ height: '40px', padding: '0 12px', border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px', fontSize: '14px', background: 'white', minWidth: '120px' }}>
          <option value="">Estado</option>
          <option value="DISPONIBLE">Disponible</option>
          <option value="CRITICO">Crítico</option>
          <option value="AGOTADO">Agotado</option>
        </select>
        <Link href="/dashboard/inventario/nuevo">
          <button style={{ height: '40px', padding: '0 20px', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '18px' }}>+</span> Agregar medicamento
          </button>
        </Link>
      </div>

      {/* Tabla */}
      <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--color-surface-alt)', borderBottom: '0.5px solid var(--color-neutral-300)' }}>
              {['Nombre', 'Categoría', 'Stock Actual', 'Stock Mínimo', 'Unidad', 'Estado', 'Acciones'].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: 'var(--color-primary)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i}>
                  {[...Array(7)].map((_, j) => (
                    <td key={j} style={{ padding: '14px 16px' }}>
                      <div style={{ height: '14px', background: '#f0f0f0', borderRadius: '4px', animation: 'pulse 1.5s infinite' }} />
                    </td>
                  ))}
                </tr>
              ))
            ) : filtrados.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: '40px', textAlign: 'center', color: 'var(--color-neutral-500)' }}>No se encontraron medicamentos</td></tr>
            ) : filtrados.map((m, i) => (
              <tr key={m.id} style={{ borderBottom: '0.5px solid var(--color-neutral-300)', background: i % 2 === 0 ? 'white' : 'var(--color-surface-alt)' }}>
                <td style={{ padding: '14px 16px', fontSize: '14px', fontWeight: 500, color: 'var(--color-neutral-900)' }}>{m.nombre}</td>
                <td style={{ padding: '14px 16px', fontSize: '14px', color: 'var(--color-neutral-700)' }}>{m.categoria}</td>
                <td style={{ padding: '14px 16px', fontSize: '14px', color: 'var(--color-neutral-900)' }}>{m.stockActual}</td>
                <td style={{ padding: '14px 16px', fontSize: '14px', color: 'var(--color-neutral-700)' }}>{m.stockMinimo}</td>
                <td style={{ padding: '14px 16px', fontSize: '14px', color: 'var(--color-neutral-700)' }}>{m.unidad}</td>
                <td style={{ padding: '14px 16px' }}>{estadoBadge(m.estado)}</td>
                <td style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <Link href={`/dashboard/inventario/${m.id}`}>
                      <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-primary)', padding: '4px' }} title="Editar">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M11.5 2.5L13.5 4.5L5 13H3V11L11.5 2.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>
                      </button>
                    </Link>
                    <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-danger)', padding: '4px' }} title="Eliminar">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 4h12M5 4V2h6v2M6 7v5M10 7v5M3 4l1 9h8l1-9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Paginación */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', padding: '12px 16px', gap: '8px', borderTop: '0.5px solid var(--color-neutral-300)' }}>
          <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
            style={{ padding: '4px 10px', border: '0.5px solid var(--color-neutral-300)', borderRadius: '6px', background: 'white', cursor: page === 0 ? 'not-allowed' : 'pointer', opacity: page === 0 ? 0.5 : 1, fontSize: '13px' }}>
            &lt; Prev
          </button>
          {[...Array(Math.min(total, 5))].map((_, i) => (
            <button key={i} onClick={() => setPage(i)}
              style={{ padding: '4px 10px', border: '0.5px solid var(--color-neutral-300)', borderRadius: '6px', background: page === i ? 'var(--color-primary)' : 'white', color: page === i ? 'white' : 'inherit', cursor: 'pointer', fontSize: '13px' }}>
              {i + 1}
            </button>
          ))}
          {total > 5 && <span style={{ fontSize: '13px' }}>...</span>}
          {total > 5 && <span style={{ fontSize: '13px' }}>{total}</span>}
          <button onClick={() => setPage(p => Math.min(total - 1, p + 1))} disabled={page >= total - 1}
            style={{ padding: '4px 10px', border: '0.5px solid var(--color-neutral-300)', borderRadius: '6px', background: 'white', cursor: page >= total - 1 ? 'not-allowed' : 'pointer', opacity: page >= total - 1 ? 0.5 : 1, fontSize: '13px' }}>
            Next &gt;
          </button>
        </div>
      </div>
    </div>
  );
}

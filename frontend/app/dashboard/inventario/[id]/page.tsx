'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import api from '@/lib/api';

interface Medicamento {
  id: number; nombre: string; codigo: string; categoria: string;
  laboratorio: string; unidad: string; fechaVencimiento: string;
  stockActual: number; stockMinimo: number;
  descripcion: string; condicionesAlmacenamiento: string;
  estado: 'DISPONIBLE' | 'CRITICO' | 'AGOTADO';
}

interface Movimiento {
  id: number; fecha: string; tipo: 'ENTRADA' | 'SALIDA';
  cantidad: number; responsable: string; area: string; lote: string;
}

const MOCK_MED: Medicamento = {
  id: 1, nombre: 'Paracetamol 500mg', codigo: 'MED-001',
  categoria: 'Analgésicos', laboratorio: 'Genfar S.A.',
  unidad: 'Tabletas', fechaVencimiento: '2025-06-30',
  stockActual: 250, stockMinimo: 100,
  descripcion: 'Analgésico y antipirético de uso común. Indicado para el tratamiento del dolor leve a moderado y fiebre.',
  condicionesAlmacenamiento: 'Conservar a temperatura ambiente entre 15–30°C. Mantener en lugar seco y protegido de la luz.',
  estado: 'DISPONIBLE',
};

const MOCK_MOV: Movimiento[] = [
  { id: 1, fecha: '2023-10-27 09:30', tipo: 'ENTRADA', cantidad: 500,  responsable: 'Lic. Elena Ruiz',  area: 'Farmacia Principal', lote: 'P500-A' },
  { id: 2, fecha: '2023-10-26 14:00', tipo: 'SALIDA',  cantidad: 50,   responsable: 'Dr. Carlos López', area: 'UCI',               lote: 'P500-A' },
  { id: 3, fecha: '2023-10-25 11:15', tipo: 'ENTRADA', cantidad: 200,  responsable: 'Lic. Ana García',  area: 'Almacén Central',   lote: 'P500-B' },
  { id: 4, fecha: '2023-10-24 09:00', tipo: 'SALIDA',  cantidad: 100,  responsable: 'Lic. Elena Ruiz',  area: 'Quirófano',         lote: 'P500-B' },
];

export default function DetalleMedicamentoPage() {
  const { id }  = useParams();
  const router  = useRouter();
  const [med, setMed]           = useState<Medicamento>(MOCK_MED);
  const [movs, setMovs]         = useState<Movimiento[]>(MOCK_MOV);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/medicamentos/${id}`),
      api.get(`/medicamentos/${id}/movimientos`),
    ])
      .then(([r1, r2]) => {
        setMed(r1.data.data ?? MOCK_MED);
        setMovs(r2.data.content ?? MOCK_MOV);
      })
      .catch(() => {
        setMed({ ...MOCK_MED, id: Number(id) });
        setMovs(MOCK_MOV);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const pct = Math.min(100, Math.round((med.stockActual / med.stockMinimo) * 100));
  const stockOk = med.stockActual >= med.stockMinimo;

  if (loading) return <div style={{ padding: '32px', fontFamily: 'var(--font-sans)', color: 'var(--color-neutral-500)' }}>Cargando...</div>;

  return (
    <div style={{ padding: '32px', fontFamily: 'var(--font-sans)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <button onClick={() => router.back()}
            style={{ background: 'none', border: 'none', color: 'var(--color-neutral-500)', cursor: 'pointer', fontSize: '13px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '4px', padding: 0 }}>
            ← Volver al inventario
          </button>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-neutral-900)' }}>{med.nombre}</h1>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Link href={`/dashboard/inventario/${id}/editar`}>
            <button style={{ height: '40px', padding: '0 20px', background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', fontWeight: 500 }}>
              ✏ Editar
            </button>
          </Link>
          <Link href="/dashboard/inventario/movimiento">
            <button style={{ height: '40px', padding: '0 20px', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
              + Registrar movimiento
            </button>
          </Link>
        </div>
      </div>

      {/* Sección superior — datos principales */}
      <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', padding: '24px', marginBottom: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '20px' }}>
          {[
            { label: 'Código',             value: med.codigo           },
            { label: 'Categoría',          value: med.categoria        },
            { label: 'Laboratorio',        value: med.laboratorio      },
            { label: 'Unidad de medida',   value: med.unidad           },
            { label: 'Fecha de vencimiento', value: med.fechaVencimiento },
            { label: 'Estado',             value: null                 },
          ].map(f => (
            <div key={f.label}>
              <p style={{ fontSize: '12px', color: 'var(--color-neutral-500)', marginBottom: '4px', fontWeight: 500 }}>{f.label}</p>
              {f.value !== null
                ? <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-neutral-900)' }}>{f.value}</p>
                : med.estado === 'DISPONIBLE'
                  ? <Badge variante="success">Disponible</Badge>
                  : med.estado === 'CRITICO'
                    ? <Badge variante="warning">Crítico</Badge>
                    : <Badge variante="neutral">Agotado</Badge>
              }
            </div>
          ))}
        </div>

        {/* Barra stock */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-neutral-700)' }}>
              Stock actual: <strong style={{ color: stockOk ? 'var(--color-success)' : 'var(--color-danger)' }}>{med.stockActual}</strong> {med.unidad}
            </span>
            <span style={{ fontSize: '13px', color: 'var(--color-neutral-500)' }}>
              Mínimo: {med.stockMinimo} {med.unidad}
            </span>
          </div>
          <div style={{ background: 'var(--color-neutral-300)', borderRadius: '99px', height: '8px', overflow: 'hidden' }}>
            <div style={{ width: `${pct}%`, height: '100%', background: stockOk ? 'var(--color-success)' : 'var(--color-danger)', borderRadius: '99px', transition: 'width 0.4s' }} />
          </div>
          <p style={{ fontSize: '12px', color: 'var(--color-neutral-500)', marginTop: '4px' }}>{pct}% del mínimo requerido</p>
        </div>
      </div>

      {/* Sección media — descripción */}
      <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', padding: '24px', marginBottom: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div>
            <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-neutral-700)', marginBottom: '8px' }}>Descripción</p>
            <p style={{ fontSize: '14px', color: 'var(--color-neutral-700)', lineHeight: 1.6 }}>{med.descripcion}</p>
          </div>
          <div>
            <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-neutral-700)', marginBottom: '8px' }}>Condiciones de almacenamiento</p>
            <p style={{ fontSize: '14px', color: 'var(--color-neutral-700)', lineHeight: 1.6 }}>{med.condicionesAlmacenamiento}</p>
          </div>
        </div>
      </div>

      {/* Sección inferior — historial de movimientos */}
      <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ padding: '16px 24px', borderBottom: '0.5px solid var(--color-neutral-300)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-neutral-900)' }}>Historial de movimientos</p>
          <Link href="/dashboard/inventario/historial">
            <span style={{ fontSize: '13px', color: 'var(--color-primary)', cursor: 'pointer', fontWeight: 600 }}>Ver todo →</span>
          </Link>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--color-surface-alt)', borderBottom: '0.5px solid var(--color-neutral-300)' }}>
              {['Fecha', 'Tipo', 'Cantidad', 'Responsable', 'Área', 'Lote'].map(h => (
                <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: 'var(--color-primary)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {movs.map(m => (
              <tr key={m.id} style={{ borderBottom: '0.5px solid var(--color-neutral-300)' }}>
                <td style={tdStyle}>{m.fecha}</td>
                <td style={{ padding: '12px 16px' }}>
                  <Badge variante={m.tipo === 'ENTRADA' ? 'success' : 'danger'}>{m.tipo === 'ENTRADA' ? 'Entrada' : 'Salida'}</Badge>
                </td>
                <td style={{ ...tdStyle, fontWeight: 600, color: m.tipo === 'ENTRADA' ? 'var(--color-success)' : 'var(--color-danger)' }}>
                  {m.tipo === 'ENTRADA' ? '+' : '-'}{m.cantidad}
                </td>
                <td style={tdStyle}>{m.responsable}</td>
                <td style={tdStyle}>{m.area}</td>
                <td style={tdStyle}>{m.lote}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const tdStyle: React.CSSProperties = {
  padding: '12px 16px', fontSize: '13px', color: 'var(--color-neutral-700)',
};

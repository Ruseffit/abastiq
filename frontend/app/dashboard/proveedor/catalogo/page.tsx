'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

interface Producto {
  id: number;
  nombreProducto: string;
  categoria?: string;
  codigoMedicamento?: string;
  precioUnitario: number;
  stockDisponible: number;
  unidadMedida: string;
  estado: 'pendiente' | 'aprobado' | 'rechazado';
  motivoRechazo?: string;
  vecesRechazado: number;
  fechaCreacion: string;
}

const ESTADO_COLOR: Record<string, string> = {
  pendiente:  '#d97706',
  aprobado:   '#16a34a',
  rechazado:  '#dc2626',
};

export default function CatalogoProveedorPage() {
  const router = useRouter();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/catalogo/proveedor')
      .then(r => setProductos(r.data.data ?? []))
      .catch(() => setProductos([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ padding: '32px', fontFamily: 'var(--font-sans)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-neutral-900)', marginBottom: '4px' }}>
            Mis Productos
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--color-neutral-500)' }}>
            Productos que has registrado para aprobación
          </p>
        </div>
        <button
          onClick={() => router.push('/dashboard/proveedor/catalogo/nuevo')}
          style={{ padding: '10px 20px', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}
        >
          + Registrar producto
        </button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--color-neutral-500)' }}>Cargando...</p>
      ) : productos.length === 0 ? (
        <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', padding: '48px', textAlign: 'center' }}>
          <p style={{ fontSize: '16px', color: 'var(--color-neutral-500)' }}>No tienes productos registrados aún.</p>
          <button
            onClick={() => router.push('/dashboard/proveedor/catalogo/nuevo')}
            style={{ marginTop: '16px', padding: '10px 20px', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}
          >
            Registrar tu primer producto
          </button>
        </div>
      ) : (
        <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--color-surface-alt)' }}>
                {['Nombre', 'Categoría', 'Código', 'Precio', 'Stock', 'Unidad', 'Estado', 'Acciones'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: 'var(--color-primary)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {productos.map(p => (
                <tr key={p.id} style={{ borderTop: '0.5px solid var(--color-neutral-300)' }}>
                  <td style={{ padding: '12px 16px', fontSize: '14px', fontWeight: 500 }}>{p.nombreProducto}</td>
                  <td style={{ padding: '12px 16px', fontSize: '14px', color: 'var(--color-neutral-600)' }}>{p.categoria ?? '-'}</td>
                  <td style={{ padding: '12px 16px', fontSize: '14px', color: 'var(--color-neutral-600)' }}>{p.codigoMedicamento ?? '-'}</td>
                  <td style={{ padding: '12px 16px', fontSize: '14px' }}>S/ {p.precioUnitario.toFixed(2)}</td>
                  <td style={{ padding: '12px 16px', fontSize: '14px' }}>{p.stockDisponible}</td>
                  <td style={{ padding: '12px 16px', fontSize: '14px', color: 'var(--color-neutral-600)' }}>{p.unidadMedida}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, color: 'white', background: ESTADO_COLOR[p.estado] }}>
                      {p.estado}
                    </span>
                    {p.estado === 'rechazado' && p.motivoRechazo && (
                      <p style={{ fontSize: '11px', color: '#dc2626', marginTop: '4px' }}>↳ {p.motivoRechazo}</p>
                    )}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {p.estado === 'rechazado' && (
                      <button
                        onClick={() => router.push(`/dashboard/proveedor/catalogo/editar/${p.id}`)}
                        style={{ padding: '6px 12px', background: 'white', border: '1px solid var(--color-neutral-300)', borderRadius: '6px', fontSize: '13px', cursor: 'pointer' }}
                      >
                        Corregir
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

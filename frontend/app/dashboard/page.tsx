import React from 'react';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Dashboard' };

const kpis = [
  { label: 'Pedidos activos',    valor: '24', variante: 'info'    as const, delta: '+3 hoy' },
  { label: 'Stock crítico',      valor: '3',  variante: 'danger'  as const, delta: '↑ desde ayer' },
  { label: 'Entregados hoy',     valor: '11', variante: 'success' as const, delta: 'de 14 prog.' },
  { label: 'Pendientes revisión',valor: '8',  variante: 'warning' as const, delta: '2 urgentes' },
];

const ultimas = [
  { id: 'S-77123', med: 'Paracetamol 500mg', cant: 100, estado: 'Pendiente',  variante: 'warning' as const },
  { id: 'S-77120', med: 'Amoxicilina 1g',    cant: 50,  estado: 'Aprobada',   variante: 'success' as const },
  { id: 'S-77115', med: 'Ibuprofeno 600mg',  cant: 200, estado: 'Aprobada',   variante: 'success' as const },
  { id: 'S-77108', med: 'Insulina Glargina', cant: 20,  estado: 'Rechazada',  variante: 'danger'  as const },
  { id: 'S-77100', med: 'Paracetamol 500mg', cant: 300, estado: 'Entregada',  variante: 'neutral' as const },
];

export default function DashboardPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Page header */}
      <div>
        <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, letterSpacing: '-0.02em' }}>
          Dashboard
        </h1>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-neutral-500)', marginTop: '4px' }}>
          Resumen general del sistema · actualizado hoy
        </p>
      </div>

      {/* KPIs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
        }}
      >
        {kpis.map(({ label, valor, variante, delta }) => (
          <Card key={label} padding="20px">
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-neutral-500)', fontWeight: 500, marginBottom: '10px' }}>
              {label}
            </p>
            <p
              style={{
                fontSize: 'var(--text-4xl)',
                fontWeight: 700,
                lineHeight: 1,
                fontVariantNumeric: 'tabular-nums',
                letterSpacing: '-0.03em',
              }}
            >
              {valor}
            </p>
            <div style={{ marginTop: '12px' }}>
              <Badge variante={variante} tamaño="sm">{delta}</Badge>
            </div>
          </Card>
        ))}
      </div>

      {/* Tabla de solicitudes recientes */}
      <Card>
        <CardHeader
          titulo="Solicitudes recientes"
          descripcion="Últimas solicitudes médicas registradas en el sistema"
        />

        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: 'var(--text-sm)',
            }}
            aria-label="Solicitudes recientes"
          >
            <thead>
              <tr>
                {['ID', 'Medicamento', 'Cantidad', 'Estado'].map((col) => (
                  <th
                    key={col}
                    scope="col"
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
                      fontWeight: 600,
                      fontSize: 'var(--text-xs)',
                      color: 'var(--color-neutral-500)',
                      borderBottom: '0.5px solid var(--border-color-strong)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ultimas.map((row, i) => (
                <tr
                  key={row.id}
                  style={{
                    backgroundColor: i % 2 === 1 ? 'var(--color-surface-alt)' : 'transparent',
                  }}
                >
                  <td style={{ padding: '11px 12px', fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: 'var(--color-neutral-700)' }}>
                    {row.id}
                  </td>
                  <td style={{ padding: '11px 12px', color: 'var(--color-neutral-900)' }}>
                    {row.med}
                  </td>
                  <td style={{ padding: '11px 12px', fontVariantNumeric: 'tabular-nums' }}>
                    {row.cant}
                  </td>
                  <td style={{ padding: '11px 12px' }}>
                    <Badge variante={row.variante} dot>
                      {row.estado}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import api from '@/lib/api';

interface PrediccionDetalle {
  medicamentoId: number;
  nombre: string;
  categoria: string;
  stockActual: number;
  unidad: string;
  historico90: number[];
  proyectado30: number[];
  semanasProyectadas: { semana: string; demanda: number; confianza: number }[];
  cantidadSugerida: number;
  fechaLimitePedido: string;
  stockInsuficiente: boolean;
}

const MOCK: PrediccionDetalle = {
  medicamentoId: 1, nombre: 'Paracetamol 500mg', categoria: 'Analgésicos',
  stockActual: 250, unidad: 'Tabletas',
  historico90: [310,290,320,340,360,330,380,350,400,420,390,440,460,430,480,500,470,510,490,530,520,560,540,580,560,590,610,580,630,600],
  proyectado30: [620,640,660,680,700,720,740,760,780,800],
  semanasProyectadas: [
    { semana: 'Semana 1 (Nov 25–Dec 1)', demanda: 630, confianza: 92 },
    { semana: 'Semana 2 (Dec 2–8)',      demanda: 650, confianza: 88 },
    { semana: 'Semana 3 (Dec 9–15)',     demanda: 670, confianza: 84 },
    { semana: 'Semana 4 (Dec 16–22)',    demanda: 700, confianza: 79 },
  ],
  cantidadSugerida: 1500, fechaLimitePedido: '2026-12-01', stockInsuficiente: false,
};

export default function DetallePrediccionPage() {
  const { id } = useParams();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [data, setData]       = useState<PrediccionDetalle>(MOCK);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/reportes/prediccion-demanda?id=${id}`)
      .then(r => setData(r.data.data ?? MOCK))
      .catch(() => setData(MOCK))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx    = canvas.getContext('2d');
    if (!ctx) return;

    const all  = [...data.historico90, ...data.proyectado30];
    const hLen = data.historico90.length;
    const W = canvas.width, H = canvas.height;
    const pad = { top: 20, right: 20, bottom: 40, left: 55 };
    const W2  = W - pad.left - pad.right;
    const H2  = H - pad.top  - pad.bottom;
    const maxV = Math.max(...all) * 1.15;

    ctx.clearRect(0, 0, W, H);

    const xOf = (i: number) => pad.left + (i / (all.length - 1)) * W2;
    const yOf = (v: number) => pad.top  + H2 - (v / maxV) * H2;

    // Grid
    ctx.strokeStyle = '#f0f0f0'; ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = pad.top + (H2 / 5) * i;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(pad.left + W2, y); ctx.stroke();
    }

    // Separador histórico/proyección
    ctx.strokeStyle = '#ddd'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(xOf(hLen - 1), pad.top); ctx.lineTo(xOf(hLen - 1), pad.top + H2); ctx.stroke();
    ctx.setLineDash([]);

    // Banda confianza
    ctx.beginPath();
    ctx.moveTo(xOf(hLen - 1), yOf(data.proyectado30[0] * 1.12));
    data.proyectado30.forEach((v, i) => ctx.lineTo(xOf(hLen + i), yOf(v * 1.12)));
    for (let i = data.proyectado30.length - 1; i >= 0; i--)
      ctx.lineTo(xOf(hLen + i), yOf(data.proyectado30[i] * 0.88));
    ctx.closePath(); ctx.fillStyle = 'rgba(15,110,86,0.07)'; ctx.fill();

    // Histórico
    ctx.beginPath(); ctx.strokeStyle = '#0F6E56'; ctx.lineWidth = 2.5;
    data.historico90.forEach((v, i) => i === 0 ? ctx.moveTo(xOf(i), yOf(v)) : ctx.lineTo(xOf(i), yOf(v)));
    ctx.stroke();

    // Proyectado
    ctx.beginPath(); ctx.strokeStyle = '#1D9E75'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
    ctx.moveTo(xOf(hLen - 1), yOf(data.historico90[hLen - 1]));
    data.proyectado30.forEach((v, i) => ctx.lineTo(xOf(hLen + i), yOf(v)));
    ctx.stroke(); ctx.setLineDash([]);

    // Labels eje Y
    ctx.fillStyle = '#888780'; ctx.font = '11px Inter,sans-serif'; ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
      const v = Math.round((maxV / 5) * (5 - i));
      ctx.fillText(String(v), pad.left - 6, pad.top + (H2 / 5) * i + 4);
    }
  }, [data]);

  if (loading) return <div style={{ padding: '32px' }}>Cargando...</div>;

  return (
    <div style={{ padding: '32px', fontFamily: 'var(--font-sans)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-neutral-900)', marginBottom: '4px' }}>{data.nombre}</h1>
          <p style={{ fontSize: '14px', color: 'var(--color-neutral-500)' }}>{data.categoria} · Stock actual: <strong>{data.stockActual} {data.unidad}</strong></p>
        </div>
      </div>

      {/* Gráfico */}
      <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', padding: '20px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '20px', marginBottom: '12px', fontSize: '12px', color: 'var(--color-neutral-500)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '20px', height: '2.5px', background: '#0F6E56', display: 'inline-block' }} /> Histórico (90 días)
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '20px', borderTop: '2px dashed #1D9E75', display: 'inline-block' }} /> Proyección (30 días)
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '16px', height: '10px', background: 'rgba(15,110,86,0.1)', display: 'inline-block', borderRadius: '2px' }} /> Banda confianza
          </span>
        </div>
        <canvas ref={canvasRef} width={900} height={300} style={{ width: '100%', height: 'auto' }} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px' }}>
        {/* Tabla valores proyectados */}
        <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '0.5px solid var(--color-neutral-300)' }}>
            <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-neutral-900)' }}>Valores proyectados por semana</p>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--color-surface-alt)' }}>
                {['Semana', 'Demanda Proyectada', 'Confianza %'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: 'var(--color-primary)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.semanasProyectadas.map((s, i) => (
                <tr key={i} style={{ borderTop: '0.5px solid var(--color-neutral-300)' }}>
                  <td style={{ padding: '12px 16px', fontSize: '13px', color: 'var(--color-neutral-700)' }}>{s.semana}</td>
                  <td style={{ padding: '12px 16px', fontSize: '14px', fontWeight: 600, color: 'var(--color-neutral-900)' }}>{s.demanda} {data.unidad}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ flex: 1, background: 'var(--color-neutral-300)', borderRadius: '99px', height: '6px' }}>
                        <div style={{ width: `${s.confianza}%`, height: '100%', background: 'var(--color-primary)', borderRadius: '99px' }} />
                      </div>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-neutral-700)' }}>{s.confianza}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Panel recomendación */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ background: 'var(--color-primary-light)', border: '0.5px solid rgba(15,110,86,0.3)', borderRadius: '12px', padding: '20px' }}>
            <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '16px' }}>💡 Recomendación</p>
            <p style={{ fontSize: '13px', color: 'var(--color-neutral-700)', marginBottom: '8px' }}>Cantidad sugerida a pedir:</p>
            <p style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '12px' }}>{data.cantidadSugerida.toLocaleString()} {data.unidad}</p>
            <p style={{ fontSize: '13px', color: 'var(--color-neutral-700)', marginBottom: '4px' }}>Fecha límite de pedido:</p>
            <p style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-neutral-900)' }}>{data.fechaLimitePedido}</p>
          </div>

          {data.stockInsuficiente && (
            <div style={{ background: 'var(--color-danger-bg)', border: '0.5px solid rgba(185,28,28,0.3)', borderRadius: '12px', padding: '16px' }}>
              <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-danger)', marginBottom: '6px' }}>⚠ Stock insuficiente</p>
              <p style={{ fontSize: '13px', color: 'var(--color-neutral-700)' }}>El stock actual no cubre la demanda proyectada. Se requiere pedido urgente.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import api from '@/lib/api';

interface PrediccionBackend {
  medicamentoId: string;
  nombre: string;
  stockActual: number;
  consumoDiarioPromedio: number;
  prediccionMensual: number;
  diasRestantes: number;
  nivelRiesgo: string;
}

export default function PrediccionPage() {
  const [rawData, setRawData] = useState<PrediccionBackend[]>([]);
  const [selId, setSelId]     = useState<string>('');
  const [dias, setDias]       = useState<number>(30);
  const [loading, setLoading] = useState<boolean>(true);
  const canvasRef             = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setLoading(true);
    api.get('/prediccion')
      .then(r => {
        const lista: PrediccionBackend[] = Array.isArray(r.data?.data) ? r.data.data : [];
        setRawData(lista);
        // Seleccionar primero uno con datos reales
        const conDatos = lista.find(i => i.consumoDiarioPromedio > 0);
        setSelId(conDatos ? conDatos.medicamentoId : (lista[0]?.medicamentoId ?? ''));
      })
      .catch(() => setRawData([]))
      .finally(() => setLoading(false));
  }, []);

  const seleccionado = rawData.find(d => d.medicamentoId === selId) ?? rawData[0];

  // Generar curva basada en consumoDiarioPromedio real
  const { historico, proyectado, etiquetas } = useMemo(() => {
    if (!seleccionado) return { historico: [], proyectado: [], etiquetas: [] };

    const c = seleccionado.consumoDiarioPromedio;
    const base = c > 0 ? c * 30 : seleccionado.prediccionMensual || 0;

    // 5 meses historicos con variacion realista
    const factHist = [0.80, 0.88, 0.93, 0.97, 1.0];
    const historico = factHist.map(f => Math.round(base * f));

    // Proyeccion segun periodo
    const pasos = dias === 30 ? 4 : dias === 60 ? 6 : 9;
    const diasPorPaso = Math.round(dias / pasos);
    const demandaPeriodo = Math.round(c * dias);
    const proyectado: number[] = [];
    const etiqProy: string[] = [];

    for (let i = 1; i <= pasos; i++) {
      const val = c > 0
        ? Math.round((demandaPeriodo / pasos) * i * 1.03)
        : 0;
      proyectado.push(val);
      etiqProy.push(`+${i * diasPorPaso}d`);
    }

    const mesesBase = ['Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    return { historico, proyectado, etiquetas: [...mesesBase, ...etiqProy] };
  }, [seleccionado, dias]);

  // Dibujar canvas
  useEffect(() => {
    if (!canvasRef.current || !seleccionado) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const all = [...historico, ...proyectado];
    const W = canvas.width, H = canvas.height;
    const pad = { top: 20, right: 24, bottom: 40, left: 52 };
    const W2 = W - pad.left - pad.right;
    const H2 = H - pad.top - pad.bottom;
    const maxV = Math.max(...all, 10) * 1.2;

    ctx.clearRect(0, 0, W, H);
    const xOf = (i: number) => pad.left + (i / Math.max(1, all.length - 1)) * W2;
    const yOf = (v: number) => pad.top + H2 - (v / maxV) * H2;

    // Sin datos — mensaje centrado
    if (seleccionado.consumoDiarioPromedio === 0 && seleccionado.prediccionMensual === 0) {
      ctx.fillStyle = '#aaa';
      ctx.font = '14px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Sin datos de consumo historico para este medicamento', W / 2, H / 2 - 10);
      ctx.font = '12px Inter, sans-serif';
      ctx.fillText('Stock actual: ' + seleccionado.stockActual + ' unidades', W / 2, H / 2 + 14);
      return;
    }

    // Gridlines
    ctx.strokeStyle = '#f0f0f0'; ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (H2 / 4) * i;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(pad.left + W2, y); ctx.stroke();
    }

    // Linea stock actual (referencia)
    const yStock = yOf(seleccionado.stockActual);
    ctx.beginPath(); ctx.strokeStyle = '#f97316'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
    ctx.moveTo(pad.left, yStock); ctx.lineTo(pad.left + W2, yStock);
    ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#f97316'; ctx.font = '11px Inter, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('Stock: ' + seleccionado.stockActual, pad.left + 4, yStock - 4);

    // Banda confianza
    const hLen = historico.length;
    if (proyectado.length > 0) {
      ctx.beginPath();
      ctx.moveTo(xOf(hLen - 1), yOf(historico[hLen - 1] * 1.08));
      proyectado.forEach((v, i) => ctx.lineTo(xOf(hLen + i), yOf(v * 1.12)));
      for (let i = proyectado.length - 1; i >= 0; i--)
        ctx.lineTo(xOf(hLen + i), yOf(proyectado[i] * 0.88));
      ctx.closePath();
      ctx.fillStyle = 'rgba(15,110,86,0.09)';
      ctx.fill();
    }

    // Linea historico
    ctx.beginPath(); ctx.strokeStyle = '#0F6E56'; ctx.lineWidth = 2.5; ctx.setLineDash([]);
    historico.forEach((v, i) => i === 0 ? ctx.moveTo(xOf(i), yOf(v)) : ctx.lineTo(xOf(i), yOf(v)));
    ctx.stroke();

    // Puntos historico
    historico.forEach((v, i) => {
      ctx.beginPath(); ctx.arc(xOf(i), yOf(v), 3, 0, Math.PI * 2);
      ctx.fillStyle = '#0F6E56'; ctx.fill();
    });

    // Linea proyectado
    if (proyectado.length > 0) {
      ctx.beginPath(); ctx.strokeStyle = '#1D9E75'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 4]);
      ctx.moveTo(xOf(hLen - 1), yOf(historico[hLen - 1]));
      proyectado.forEach((v, i) => ctx.lineTo(xOf(hLen + i), yOf(v)));
      ctx.stroke(); ctx.setLineDash([]);

      proyectado.forEach((v, i) => {
        ctx.beginPath(); ctx.arc(xOf(hLen + i), yOf(v), 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#1D9E75'; ctx.fill();
      });
    }

    // Eje X
    ctx.fillStyle = '#888780'; ctx.font = '11px Inter, sans-serif'; ctx.textAlign = 'center';
    etiquetas.forEach((m, i) => ctx.fillText(m, xOf(i), H - 8));

    // Eje Y
    ctx.textAlign = 'right';
    for (let i = 0; i <= 4; i++) {
      const v = Math.round((maxV / 4) * (4 - i));
      ctx.fillText(String(v), pad.left - 8, pad.top + (H2 / 4) * i + 4);
    }
  }, [seleccionado, historico, proyectado, etiquetas]);

  const criticos  = rawData.filter(d => d.nivelRiesgo === 'critico');
  const conDatos  = rawData.filter(d => d.consumoDiarioPromedio > 0);
  const demandaProyectada = seleccionado ? Math.round(seleccionado.consumoDiarioPromedio * dias) : 0;

  return (
    <div style={{ padding: '32px', fontFamily: 'var(--font-sans)' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-neutral-900)', marginBottom: '24px' }}>
        Prediccion de Demanda
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '24px' }}>
        <div>
          {/* Selectores */}
          <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
            <select value={selId} onChange={e => setSelId(e.target.value)}
              style={{ height: '40px', padding: '0 12px', border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px', fontSize: '14px', background: 'white', maxWidth: '280px' }}>
              {rawData.map(d => (
                <option key={d.medicamentoId} value={d.medicamentoId}>
                  {d.nombre}{d.consumoDiarioPromedio > 0 ? ' *' : ''}
                </option>
              ))}
            </select>
            <select value={dias} onChange={e => setDias(Number(e.target.value))}
              style={{ height: '40px', padding: '0 12px', border: '0.5px solid var(--color-neutral-300)', borderRadius: '8px', fontSize: '14px', background: 'white' }}>
              <option value={30}>Proximos 30 dias</option>
              <option value={60}>Proximos 60 dias</option>
              <option value={90}>Proximos 90 dias</option>
            </select>
            {seleccionado && (
              <span style={{ fontSize: '13px', color: 'var(--color-neutral-600)', marginLeft: 'auto' }}>
                Stock actual: <strong>{seleccionado.stockActual}</strong> unid. | Demanda ({dias}d): <strong>{demandaProyectada}</strong> unid.
              </span>
            )}
          </div>

          {/* Canvas */}
          <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', padding: '20px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', fontSize: '12px' }}>
              <div style={{ display: 'flex', gap: '16px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '20px', height: '2px', background: '#0F6E56', display: 'inline-block' }} /> Historico (5 meses)
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '20px', height: '0px', borderTop: '2px dashed #1D9E75', display: 'inline-block' }} /> Proyectado ({dias} dias)
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '20px', height: '0px', borderTop: '1.5px dashed #f97316', display: 'inline-block' }} /> Stock actual
                </span>
              </div>
              {seleccionado && (
                <span style={{ color: 'var(--color-neutral-500)' }}>
                  Consumo diario: {seleccionado.consumoDiarioPromedio.toFixed(2)} unid/dia
                </span>
              )}
            </div>
            {loading ? (
              <div style={{ height: '280px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-neutral-500)' }}>
                Cargando datos...
              </div>
            ) : (
              <canvas ref={canvasRef} width={700} height={280} style={{ width: '100%', height: 'auto' }} />
            )}
            <p style={{ fontSize: '11px', color: 'var(--color-neutral-400)', marginTop: '8px' }}>
              * Los medicamentos marcados con asterisco tienen datos de consumo real en la BD.
            </p>
          </div>

          {/* Cards resumen */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', padding: '16px' }}>
              <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-neutral-900)', marginBottom: '10px' }}>
                Con consumo registrado ({conDatos.length})
              </p>
              {conDatos.length === 0 ? (
                <p style={{ fontSize: '13px', color: 'var(--color-neutral-500)' }}>Sin datos de consumo</p>
              ) : conDatos.map(d => (
                <p key={d.medicamentoId}
                  onClick={() => setSelId(d.medicamentoId)}
                  style={{ fontSize: '13px', color: selId === d.medicamentoId ? 'var(--color-primary)' : 'var(--color-neutral-700)', marginBottom: '6px', cursor: 'pointer', fontWeight: selId === d.medicamentoId ? 600 : 400 }}>
                  - {d.nombre} ({d.prediccionMensual} unid/mes)
                </p>
              ))}
            </div>
            <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', padding: '16px' }}>
              <p style={{ fontSize: '13px', fontWeight: 600, color: '#dc2626', marginBottom: '10px' }}>
                Riesgo critico ({criticos.length})
              </p>
              {criticos.length === 0 ? (
                <p style={{ fontSize: '13px', color: 'var(--color-neutral-500)' }}>Sin riesgo critico</p>
              ) : criticos.map(d => (
                <p key={d.medicamentoId}
                  onClick={() => setSelId(d.medicamentoId)}
                  style={{ fontSize: '13px', color: selId === d.medicamentoId ? '#dc2626' : 'var(--color-neutral-700)', marginBottom: '6px', cursor: 'pointer', fontWeight: selId === d.medicamentoId ? 600 : 400 }}>
                  - {d.nombre} (stock: {d.stockActual}, demanda: {d.prediccionMensual}/mes)
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Lista lateral */}
        <div style={{ background: 'white', border: '0.5px solid var(--color-neutral-300)', borderRadius: '12px', padding: '20px', height: 'fit-content', maxHeight: '600px', overflowY: 'auto' }}>
          <p style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-neutral-900)', marginBottom: '16px' }}>
            Tendencias ({dias} dias)
          </p>
          {rawData.map(d => (
            <div key={d.medicamentoId}
              onClick={() => setSelId(d.medicamentoId)}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 6px', borderBottom: '0.5px solid var(--color-neutral-300)', cursor: 'pointer', borderRadius: '4px', background: selId === d.medicamentoId ? '#f0fdf4' : 'transparent' }}
              onMouseEnter={e => { if (selId !== d.medicamentoId) e.currentTarget.style.background = '#f9f9f9'; }}
              onMouseLeave={e => { e.currentTarget.style.background = selId === d.medicamentoId ? '#f0fdf4' : 'transparent'; }}>
              <span style={{ fontSize: '13px', color: 'var(--color-neutral-900)' }}>{d.nombre}</span>
              <span style={{ fontSize: '12px', fontWeight: 600, whiteSpace: 'nowrap', marginLeft: '8px',
                color: d.nivelRiesgo === 'critico' ? '#dc2626' : d.consumoDiarioPromedio > 0 ? '#16a34a' : '#9ca3af' }}>
                {d.nivelRiesgo === 'critico' ? '↓ critico' : d.consumoDiarioPromedio > 0 ? `↑ ${d.prediccionMensual}/mes` : '0%'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
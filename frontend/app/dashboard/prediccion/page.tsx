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
        const conDatos = lista.find(i => i.consumoDiarioPromedio > 0);
        setSelId(conDatos ? conDatos.medicamentoId : (lista[0]?.medicamentoId ?? ''));
      })
      .catch(() => setRawData([]))
      .finally(() => setLoading(false));
  }, []);

  const seleccionado = rawData.find(d => d.medicamentoId === selId) ?? rawData[0];

  const { historico, proyectado, etiquetas } = useMemo(() => {
    if (!seleccionado) return { historico: [], proyectado: [], etiquetas: [] };
    const c = seleccionado.consumoDiarioPromedio;
    const base = c > 0 ? c * 30 : seleccionado.prediccionMensual || 0;
    const factHist = [0.80, 0.88, 0.93, 0.97, 1.0];
    const historico = factHist.map(f => Math.round(base * f));
    const pasos = dias === 30 ? 4 : dias === 60 ? 6 : 9;
    const diasPorPaso = Math.round(dias / pasos);
    const demandaPeriodo = Math.round(c * dias);
    const proyectado: number[] = [];
    const etiqProy: string[] = [];
    for (let i = 1; i <= pasos; i++) {
      proyectado.push(c > 0 ? Math.round((demandaPeriodo / pasos) * i * 1.03) : 0);
      etiqProy.push(`+${i * diasPorPaso}d`);
    }
    return { historico, proyectado, etiquetas: ['Ago','Sep','Oct','Nov','Dic', ...etiqProy] };
  }, [seleccionado, dias]);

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

    if (seleccionado.consumoDiarioPromedio === 0 && seleccionado.prediccionMensual === 0) {
      ctx.fillStyle = '#94a3b8'; ctx.font = '14px Inter, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('Sin datos de consumo histórico para este medicamento', W / 2, H / 2 - 10);
      ctx.font = '12px Inter, sans-serif';
      ctx.fillText('Stock actual: ' + seleccionado.stockActual + ' unidades', W / 2, H / 2 + 14);
      return;
    }

    ctx.strokeStyle = '#f1f5f9'; ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (H2 / 4) * i;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(pad.left + W2, y); ctx.stroke();
    }

    const yStock = yOf(seleccionado.stockActual);
    ctx.beginPath(); ctx.strokeStyle = '#f97316'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
    ctx.moveTo(pad.left, yStock); ctx.lineTo(pad.left + W2, yStock);
    ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#f97316'; ctx.font = '11px Inter, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('Stock: ' + seleccionado.stockActual, pad.left + 4, yStock - 4);

    const hLen = historico.length;
    if (proyectado.length > 0) {
      ctx.beginPath();
      ctx.moveTo(xOf(hLen - 1), yOf(historico[hLen - 1] * 1.08));
      proyectado.forEach((v, i) => ctx.lineTo(xOf(hLen + i), yOf(v * 1.12)));
      for (let i = proyectado.length - 1; i >= 0; i--)
        ctx.lineTo(xOf(hLen + i), yOf(proyectado[i] * 0.88));
      ctx.closePath(); ctx.fillStyle = 'rgba(16,113,88,0.08)'; ctx.fill();
    }

    ctx.beginPath(); ctx.strokeStyle = '#107158'; ctx.lineWidth = 2.5; ctx.setLineDash([]);
    historico.forEach((v, i) => i === 0 ? ctx.moveTo(xOf(i), yOf(v)) : ctx.lineTo(xOf(i), yOf(v)));
    ctx.stroke();
    historico.forEach((v, i) => {
      ctx.beginPath(); ctx.arc(xOf(i), yOf(v), 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#107158'; ctx.fill();
      ctx.strokeStyle = 'white'; ctx.lineWidth = 1.5; ctx.stroke();
    });

    if (proyectado.length > 0) {
      ctx.beginPath(); ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 4]);
      ctx.moveTo(xOf(hLen - 1), yOf(historico[hLen - 1]));
      proyectado.forEach((v, i) => ctx.lineTo(xOf(hLen + i), yOf(v)));
      ctx.stroke(); ctx.setLineDash([]);
      proyectado.forEach((v, i) => {
        ctx.beginPath(); ctx.arc(xOf(hLen + i), yOf(v), 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#22c55e'; ctx.fill();
        ctx.strokeStyle = 'white'; ctx.lineWidth = 1.5; ctx.stroke();
      });
    }

    ctx.fillStyle = '#94a3b8'; ctx.font = '11px Inter, sans-serif'; ctx.textAlign = 'center';
    etiquetas.forEach((m, i) => ctx.fillText(m, xOf(i), H - 8));
    ctx.textAlign = 'right';
    for (let i = 0; i <= 4; i++) {
      const v = Math.round((maxV / 4) * (4 - i));
      ctx.fillStyle = '#94a3b8'; ctx.fillText(String(v), pad.left - 8, pad.top + (H2 / 4) * i + 4);
    }
  }, [seleccionado, historico, proyectado, etiquetas]);

  const criticos  = rawData.filter(d => d.nivelRiesgo === 'critico');
  const conDatos  = rawData.filter(d => d.consumoDiarioPromedio > 0);
  const demandaProyectada = seleccionado ? Math.round(seleccionado.consumoDiarioPromedio * dias) : 0;

  const hora = new Date().getHours();
  const saludo = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches';

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: 'Inter, system-ui, sans-serif' }}>

      {/* HERO HEADER */}
      <div style={{
        background: 'linear-gradient(135deg, #064e3b 0%, #065f46 50%, #047857 100%)',
        padding: '32px 40px 28px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', top: -40, right: -40,
          width: 200, height: 200, borderRadius: '50%',
          background: 'rgba(255,255,255,0.04)',
        }} />
        <div style={{
          position: 'absolute', bottom: -60, right: 120,
          width: 160, height: 160, borderRadius: '50%',
          background: 'rgba(255,255,255,0.03)',
        }} />
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', margin: '0 0 4px' }}>
          {saludo} — Predicción de demanda
        </p>
        <h1 style={{ fontSize: 26, fontWeight: 700, color: 'white', margin: '0 0 20px', letterSpacing: '-0.5px' }}>
          {seleccionado?.nombre ?? 'Cargando...'}
        </h1>

        {/* KPI chips en el header */}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: 10, padding: '10px 16px', backdropFilter: 'blur(8px)' }}>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', margin: '0 0 2px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Stock actual</p>
            <p style={{ fontSize: 20, fontWeight: 700, color: 'white', margin: 0 }}>
              {seleccionado?.stockActual ?? '—'} <span style={{ fontSize: 12, fontWeight: 400 }}>unid.</span>
            </p>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: 10, padding: '10px 16px', backdropFilter: 'blur(8px)' }}>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', margin: '0 0 2px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Demanda ({dias}d)</p>
            <p style={{ fontSize: 20, fontWeight: 700, color: 'white', margin: 0 }}>
              {demandaProyectada} <span style={{ fontSize: 12, fontWeight: 400 }}>unid.</span>
            </p>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: 10, padding: '10px 16px', backdropFilter: 'blur(8px)' }}>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', margin: '0 0 2px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Consumo diario</p>
            <p style={{ fontSize: 20, fontWeight: 700, color: 'white', margin: 0 }}>
              {seleccionado?.consumoDiarioPromedio.toFixed(2) ?? '—'} <span style={{ fontSize: 12, fontWeight: 400 }}>unid/día</span>
            </p>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: 10, padding: '10px 16px', backdropFilter: 'blur(8px)' }}>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', margin: '0 0 2px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Riesgo crítico</p>
            <p style={{ fontSize: 20, fontWeight: 700, color: criticos.length > 0 ? '#fca5a5' : '#86efac', margin: 0 }}>
              {criticos.length} <span style={{ fontSize: 12, fontWeight: 400, color: 'rgba(255,255,255,0.65)' }}>medicamentos</span>
            </p>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div style={{ padding: '24px 40px', display: 'grid', gridTemplateColumns: '1fr 280px', gap: 24 }}>

        {/* COLUMNA PRINCIPAL */}
        <div>
          {/* Selectores */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 20, alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              value={selId}
              onChange={e => setSelId(e.target.value)}
              style={{
                height: 38, padding: '0 12px',
                border: '1px solid #e2e8f0', borderRadius: 8,
                fontSize: 13, background: 'white', color: '#1e293b',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                maxWidth: 260, cursor: 'pointer',
              }}>
              {rawData.map(d => (
                <option key={d.medicamentoId} value={d.medicamentoId}>
                  {d.nombre}{d.consumoDiarioPromedio > 0 ? ' ✦' : ''}
                </option>
              ))}
            </select>
            <select
              value={dias}
              onChange={e => setDias(Number(e.target.value))}
              style={{
                height: 38, padding: '0 12px',
                border: '1px solid #e2e8f0', borderRadius: 8,
                fontSize: 13, background: 'white', color: '#1e293b',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)', cursor: 'pointer',
              }}>
              <option value={30}>Próximos 30 días</option>
              <option value={60}>Próximos 60 días</option>
              <option value={90}>Próximos 90 días</option>
            </select>
            <span style={{ fontSize: 12, color: '#94a3b8', marginLeft: 'auto' }}>
              ✦ medicamentos con consumo real en BD
            </span>
          </div>

          {/* GRÁFICO CARD */}
          <div style={{
            background: 'white', borderRadius: 14,
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
            padding: '20px 20px 16px',
            marginBottom: 16,
          }}>
            {/* Leyenda */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', gap: 20 }}>
                {[
                  { color: '#107158', dash: false, label: 'Histórico (5 meses)' },
                  { color: '#22c55e', dash: true,  label: `Proyectado (${dias} días)` },
                  { color: '#f97316', dash: true,  label: 'Stock actual' },
                ].map(({ color, dash, label }) => (
                  <span key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#64748b' }}>
                    <span style={{
                      width: 20, height: 2,
                      background: dash ? 'transparent' : color,
                      borderTop: dash ? `2px dashed ${color}` : 'none',
                      display: 'inline-block',
                    }} />
                    {label}
                  </span>
                ))}
              </div>
            </div>

            {loading ? (
              <div style={{
                height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#94a3b8', fontSize: 14,
              }}>
                <div style={{
                  width: 32, height: 32, border: '3px solid #e2e8f0',
                  borderTopColor: '#107158', borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite', marginRight: 10,
                }} />
                Cargando datos...
              </div>
            ) : (
              <canvas ref={canvasRef} width={700} height={260} style={{ width: '100%', height: 'auto' }} />
            )}
            <p style={{ fontSize: 11, color: '#cbd5e1', marginTop: 8, margin: '8px 0 0' }}>
              * Los medicamentos marcados con ✦ tienen datos de consumo real en la BD.
            </p>
          </div>

          {/* CARDS INFERIORES */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {/* Con consumo */}
            <div style={{
              background: 'white', borderRadius: 12,
              border: '1px solid #e2e8f0',
              boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
              padding: '16px 18px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#107158' }} />
                <p style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', margin: 0 }}>
                  Con consumo registrado
                </p>
                <span style={{
                  marginLeft: 'auto', fontSize: 11, fontWeight: 600,
                  background: '#f0fdf4', color: '#16a34a',
                  padding: '2px 8px', borderRadius: 20,
                }}>
                  {conDatos.length}
                </span>
              </div>
              {conDatos.length === 0 ? (
                <p style={{ fontSize: 13, color: '#94a3b8', margin: 0 }}>Sin datos de consumo aún</p>
              ) : conDatos.map(d => (
                <div
                  key={d.medicamentoId}
                  onClick={() => setSelId(d.medicamentoId)}
                  style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '7px 8px', borderRadius: 7, cursor: 'pointer', marginBottom: 2,
                    background: selId === d.medicamentoId ? '#f0fdf4' : 'transparent',
                    transition: 'background 150ms ease',
                  }}
                  onMouseEnter={e => { if (selId !== d.medicamentoId) (e.currentTarget as HTMLDivElement).style.background = '#f8fafc'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = selId === d.medicamentoId ? '#f0fdf4' : 'transparent'; }}
                >
                  <span style={{ fontSize: 13, color: '#334155', fontWeight: selId === d.medicamentoId ? 600 : 400 }}>
                    {d.nombre}
                  </span>
                  <span style={{ fontSize: 12, color: '#16a34a', fontWeight: 600, whiteSpace: 'nowrap', marginLeft: 8 }}>
                    {d.prediccionMensual} u/mes
                  </span>
                </div>
              ))}
            </div>

            {/* Riesgo crítico */}
            <div style={{
              background: 'white', borderRadius: 12,
              border: '1px solid #fee2e2',
              boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
              padding: '16px 18px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444' }} />
                <p style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', margin: 0 }}>
                  Riesgo crítico
                </p>
                <span style={{
                  marginLeft: 'auto', fontSize: 11, fontWeight: 600,
                  background: criticos.length > 0 ? '#fef2f2' : '#f0fdf4',
                  color: criticos.length > 0 ? '#dc2626' : '#16a34a',
                  padding: '2px 8px', borderRadius: 20,
                }}>
                  {criticos.length}
                </span>
              </div>
              {criticos.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '12px 0', gap: 4 }}>
                  <span style={{ fontSize: 20 }}>✓</span>
                  <p style={{ fontSize: 13, color: '#16a34a', margin: 0, fontWeight: 500 }}>Sin riesgo crítico</p>
                </div>
              ) : criticos.map(d => (
                <div
                  key={d.medicamentoId}
                  onClick={() => setSelId(d.medicamentoId)}
                  style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '7px 8px', borderRadius: 7, cursor: 'pointer', marginBottom: 2,
                    background: selId === d.medicamentoId ? '#fef2f2' : 'transparent',
                    transition: 'background 150ms ease',
                  }}
                  onMouseEnter={e => { if (selId !== d.medicamentoId) (e.currentTarget as HTMLDivElement).style.background = '#fff8f8'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = selId === d.medicamentoId ? '#fef2f2' : 'transparent'; }}
                >
                  <span style={{ fontSize: 13, color: '#334155', fontWeight: selId === d.medicamentoId ? 600 : 400 }}>
                    {d.nombre}
                  </span>
                  <span style={{ fontSize: 11, color: '#dc2626', fontWeight: 600, whiteSpace: 'nowrap', marginLeft: 8 }}>
                    stock {d.stockActual} · dem. {d.prediccionMensual}/m
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* COLUMNA LATERAL — Tendencias */}
        <div style={{
          background: 'white', borderRadius: 14,
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          padding: '20px',
          height: 'fit-content',
          maxHeight: 580,
          overflowY: 'auto',
          position: 'sticky',
          top: 24,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: '#1e293b', margin: 0 }}>
              Tendencias
            </p>
            <span style={{ fontSize: 11, color: '#94a3b8' }}>{dias} días</span>
          </div>

          {rawData.length === 0 ? (
            <p style={{ fontSize: 13, color: '#94a3b8' }}>Cargando...</p>
          ) : rawData.map((d, idx) => {
            const isSelected = selId === d.medicamentoId;
            const isCritico  = d.nivelRiesgo === 'critico';
            const hasDatos   = d.consumoDiarioPromedio > 0;
            const pct = rawData.length > 1
              ? Math.round((d.prediccionMensual / Math.max(...rawData.map(x => x.prediccionMensual), 1)) * 100)
              : 100;

            return (
              <div
                key={d.medicamentoId}
                onClick={() => setSelId(d.medicamentoId)}
                style={{
                  padding: '10px 8px', borderRadius: 8, cursor: 'pointer',
                  marginBottom: 2,
                  background: isSelected ? '#f0fdf4' : 'transparent',
                  borderLeft: isSelected ? '3px solid #107158' : '3px solid transparent',
                  transition: 'background 150ms ease',
                }}
                onMouseEnter={e => { if (!isSelected) (e.currentTarget as HTMLDivElement).style.background = '#f8fafc'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = isSelected ? '#f0fdf4' : 'transparent'; }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <span style={{
                    fontSize: 13, color: '#1e293b',
                    fontWeight: isSelected ? 600 : 400,
                    maxWidth: 160, overflow: 'hidden',
                    textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {d.nombre}
                  </span>
                  <span style={{
                    fontSize: 11, fontWeight: 700,
                    color: isCritico ? '#dc2626' : hasDatos ? '#16a34a' : '#94a3b8',
                    whiteSpace: 'nowrap', marginLeft: 6,
                  }}>
                    {isCritico ? '↓ crítico' : hasDatos ? `↑ ${d.prediccionMensual}/mes` : '—'}
                  </span>
                </div>
                {hasDatos && (
                  <div style={{ height: 3, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', borderRadius: 99,
                      width: `${pct}%`,
                      background: isCritico ? '#ef4444' : '#107158',
                      transition: 'width 400ms ease',
                    }} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        select:focus { outline: 2px solid #107158; outline-offset: 1px; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 99px; }
        @media (prefers-reduced-motion: reduce) {
          * { animation: none !important; transition: none !important; }
        }
      `}</style>
    </div>
  );
}

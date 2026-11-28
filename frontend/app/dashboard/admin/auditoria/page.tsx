'use client'
// app/dashboard/admin/auditoria/page.tsx — Logs de Auditoría

import React, { useState, useEffect } from 'react'
import { AuditoriaLog } from '@/types/admin'
import { ResultadoBadge, Button, EmptyState, SkeletonRow } from '@/components/ui/AdminUI'

const MODULOS = ['Usuarios', 'Inventario', 'Solicitudes', 'Configuración', 'Reportes']
const ACCIONES = ['Inicio sesión', 'Cierre sesión', 'Crear', 'Editar', 'Eliminar', 'Exportar', 'Aprobar', 'Rechazar']

function randomItem<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)] }

const MOCK_LOGS: AuditoriaLog[] = Array.from({ length: 32 }, (_, i) => ({
  id: String(i + 1),
  timestamp: `2023-10-${String(28 - Math.floor(i / 5)).padStart(2, '0')} ${String(Math.floor(Math.random() * 23)).padStart(2, '0')}:${String(Math.floor(Math.random() * 59)).padStart(2, '0')}`,
  usuario: ['Roberto Díaz', 'María González', 'Dr. Carlos Ruiz', 'Ana López'][i % 4],
  accion: randomItem(ACCIONES),
  modulo: randomItem(MODULOS),
  ip: `192.168.${Math.floor(Math.random() * 3)}.${Math.floor(Math.random() * 254) + 1}`,
  resultado: (Math.random() > 0.15 ? 'exitoso' : 'error') as 'exitoso' | 'error',
}))

// ─── Bar Chart ────────────────────────────────────────────────────────────────

const DIAS_SEMANA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const DATA_CHART = [24, 18, 31, 27, 22, 9, 6]
const MAX_VAL = Math.max(...DATA_CHART)

function BarChart() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-5">
      <p className="text-sm font-semibold text-gray-800 mb-4">Actividad — últimos 7 días</p>
      <div className="flex items-end gap-2 h-28">
        {DATA_CHART.map((v, i) => {
          const pct = Math.round((v / MAX_VAL) * 100)
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
              <span className="text-[10px] text-gray-400 tabular-nums">{v}</span>
              <div className="w-full flex items-end" style={{ height: '72px' }}>
                <div
                  className="w-full rounded-t bg-[#0F6E56] transition-all duration-300"
                  style={{ height: `${pct}%`, minHeight: '4px' }}
                  aria-label={`${DIAS_SEMANA[i]}: ${v} acciones`}
                />
              </div>
              <span className="text-[10px] text-gray-500">{DIAS_SEMANA[i]}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Filtros ──────────────────────────────────────────────────────────────────

interface FiltrosState {
  busqueda: string; usuario: string; modulo: string; accion: string
  fechaDesde: string; fechaHasta: string
}

function FiltrosPanel({ filtros, onChange, onExportar }: {
  filtros: FiltrosState
  onChange: (f: FiltrosState) => void
  onExportar: () => void
}) {
  const usuarios = Array.from(new Set(MOCK_LOGS.map((l) => l.usuario)))
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-5">
      <div className="flex flex-wrap gap-3 items-end">
        <div className="relative flex-1 min-w-48">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <circle cx="6" cy="6" r="4" stroke="currentColor" strokeWidth="1.2"/>
            <path d="M10 10l2 2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
          <input type="search" placeholder="Buscar…" value={filtros.busqueda}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...filtros, busqueda: e.target.value })}
            className="w-full h-9 pl-8 pr-3 rounded-lg text-sm border border-gray-200 bg-white placeholder:text-gray-400 focus-visible:outline-2 focus-visible:outline-[#0F6E56] focus-visible:border-transparent"
          />
        </div>
        <select value={filtros.usuario}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onChange({ ...filtros, usuario: e.target.value })}
          className="h-9 px-3 rounded-lg text-sm border border-gray-200 bg-white text-gray-700 focus-visible:outline-2 focus-visible:outline-[#0F6E56] min-w-40"
        >
          <option value="">Todos los usuarios</option>
          {usuarios.map((u) => <option key={u} value={u}>{u}</option>)}
        </select>
        <select value={filtros.modulo}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onChange({ ...filtros, modulo: e.target.value })}
          className="h-9 px-3 rounded-lg text-sm border border-gray-200 bg-white text-gray-700 focus-visible:outline-2 focus-visible:outline-[#0F6E56] min-w-36"
        >
          <option value="">Todos los módulos</option>
          {MODULOS.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <select value={filtros.accion}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onChange({ ...filtros, accion: e.target.value })}
          className="h-9 px-3 rounded-lg text-sm border border-gray-200 bg-white text-gray-700 focus-visible:outline-2 focus-visible:outline-[#0F6E56] min-w-36"
        >
          <option value="">Todas las acciones</option>
          {ACCIONES.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <input type="date" value={filtros.fechaDesde}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...filtros, fechaDesde: e.target.value })}
          aria-label="Fecha desde"
          className="h-9 px-3 rounded-lg text-sm border border-gray-200 bg-white text-gray-700 focus-visible:outline-2 focus-visible:outline-[#0F6E56]"
        />
        <input type="date" value={filtros.fechaHasta}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...filtros, fechaHasta: e.target.value })}
          aria-label="Fecha hasta"
          className="h-9 px-3 rounded-lg text-sm border border-gray-200 bg-white text-gray-700 focus-visible:outline-2 focus-visible:outline-[#0F6E56]"
        />
        <Button variant="secondary" onClick={onExportar}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="mr-1.5" aria-hidden="true">
            <path d="M7 2v8M4 7l3 3 3-3M2 11h10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Exportar
        </Button>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const PAGE_SIZE = 15

export default function AuditoriaLogsPage() {
  const [logs, setLogs] = useState<AuditoriaLog[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [filtros, setFiltros] = useState<FiltrosState>({
    busqueda: '', usuario: '', modulo: '', accion: '', fechaDesde: '', fechaHasta: '',
  })

  useEffect(() => {
    const timer = setTimeout(() => { setLogs(MOCK_LOGS); setLoading(false) }, 600)
    return () => clearTimeout(timer)
  }, [])

  const filtrados = logs.filter((log) => {
    const q = filtros.busqueda.toLowerCase()
    const matchQ = !q || log.usuario.toLowerCase().includes(q) || log.accion.toLowerCase().includes(q) || log.modulo.toLowerCase().includes(q) || log.ip.includes(q)
    return matchQ
      && (!filtros.usuario || log.usuario === filtros.usuario)
      && (!filtros.modulo  || log.modulo  === filtros.modulo)
      && (!filtros.accion  || log.accion  === filtros.accion)
  })

  const totalPags = Math.ceil(filtrados.length / PAGE_SIZE)
  const slice = filtrados.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function handleExportar() {
    const csv = [
      'Timestamp,Usuario,Acción,Módulo,IP,Resultado',
      ...filtrados.map((l) => `"${l.timestamp}","${l.usuario}","${l.accion}","${l.modulo}","${l.ip}","${l.resultado}"`),
    ].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `auditoria-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-xl font-semibold text-gray-900 mb-5">Auditoría — logs</h1>

      <BarChart />

      <FiltrosPanel
        filtros={filtros}
        onChange={(f) => { setFiltros(f); setPage(1) }}
        onExportar={handleExportar}
      />

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {['Timestamp', 'Usuario', 'Acción', 'Módulo', 'IP', 'Resultado'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
              ) : slice.length === 0 ? (
                <tr><td colSpan={6}><EmptyState title="Sin resultados" description="Ningún log coincide con los filtros seleccionados." /></td></tr>
              ) : (
                slice.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50 transition-colors duration-100">
                    <td className="px-4 py-2.5 text-gray-500 tabular-nums text-xs whitespace-nowrap">{log.timestamp}</td>
                    <td className="px-4 py-2.5 text-gray-800 font-medium whitespace-nowrap">{log.usuario}</td>
                    <td className="px-4 py-2.5 text-gray-600 whitespace-nowrap">{log.accion}</td>
                    <td className="px-4 py-2.5 text-gray-600 whitespace-nowrap">{log.modulo}</td>
                    <td className="px-4 py-2.5 text-gray-500 tabular-nums text-xs whitespace-nowrap">{log.ip}</td>
                    <td className="px-4 py-2.5"><ResultadoBadge resultado={log.resultado} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {!loading && totalPags > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-500">{filtrados.length} resultados · pág. {page} de {totalPags}</p>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} aria-label="Página anterior">‹ Anterior</Button>
              <Button variant="ghost" size="sm" onClick={() => setPage((p) => Math.min(totalPags, p + 1))} disabled={page === totalPags} aria-label="Página siguiente">Siguiente ›</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

'use client'
// app/dashboard/admin/usuarios/solicitudes/page.tsx — Solicitudes de Acceso Pendientes

import React, { useState, useEffect } from 'react'
import { SolicitudAcceso, Rol } from '@/types/admin'
import { Avatar, RolBadge, Button, Modal, EmptyState } from '@/components/ui/AdminUI'

const MOCK_SOLICITUDES: SolicitudAcceso[] = [
  { id: '1', nombre: 'María González',  correo: 'maria.gonzalez@clinicamx.com', area: 'Farmacia',         rolSolicitado: 'Farmacéutico', fecha: '2023-10-28 11:30', mensaje: 'Nuevo farmacéutico para el turno de tarde.' },
  { id: '2', nombre: 'Dr. Carlos Ruiz', correo: 'carlos.ruiz@clinicamx.com',    area: 'Medicina General', rolSolicitado: 'Médico',       fecha: '2023-10-28 09:45' },
  { id: '3', nombre: 'Ana López',       correo: 'ana.lopez@medsupply.com',       area: 'Compras',          rolSolicitado: 'Proveedor',    fecha: '2023-10-27 16:00', mensaje: 'Actualizando rol de acceso de lectura a escritura.' },
]

const ROLES: Rol[] = ['Admin', 'Farmacéutico', 'Médico', 'Proveedor']

function AprobarModal({
  solicitud, onConfirm, onCancel,
}: {
  solicitud: SolicitudAcceso
  onConfirm: (rol: Rol) => void
  onCancel: () => void
}) {
  const [rolSeleccionado, setRolSeleccionado] = useState<Rol>(solicitud.rolSolicitado)

  return (
    <Modal open onClose={onCancel} title="Confirmar aprobación"
      footer={<><Button variant="secondary" onClick={onCancel}>Cancelar</Button><Button onClick={() => onConfirm(rolSeleccionado)}>Confirmar</Button></>}
    >
      <div className="flex flex-col gap-4">
        <p className="text-sm text-gray-600">
          Confirme el rol asignado para{' '}
          <span className="font-semibold text-gray-900">{solicitud.nombre}</span>.
        </p>
        <div className="flex flex-col gap-1">
          <label htmlFor="rol-confirm" className="text-sm font-medium text-gray-700">Rol</label>
          <select
            id="rol-confirm"
            value={rolSeleccionado}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setRolSeleccionado(e.target.value as Rol)}
            className="h-9 px-3 rounded-lg text-sm border border-gray-200 bg-white text-gray-900 focus-visible:outline-2 focus-visible:outline-[#0F6E56] focus-visible:border-transparent"
          >
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
      </div>
    </Modal>
  )
}

function RechazarModal({
  solicitud, onConfirm, onCancel,
}: {
  solicitud: SolicitudAcceso
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <Modal open onClose={onCancel} title="Confirmar rechazo"
      footer={<><Button variant="secondary" onClick={onCancel}>Cancelar</Button><Button variant="danger" onClick={onConfirm}>Rechazar solicitud</Button></>}
    >
      <p className="text-sm text-gray-600">
        ¿Rechazar la solicitud de{' '}
        <span className="font-semibold text-gray-900">{solicitud.nombre}</span>?
        Esta acción notificará al solicitante.
      </p>
    </Modal>
  )
}

function SolicitudCard({
  solicitud, onAprobar, onRechazar,
}: {
  solicitud: SolicitudAcceso
  onAprobar: (s: SolicitudAcceso) => void
  onRechazar: (s: SolicitudAcceso) => void
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex flex-col gap-4">
      <div className="flex items-start gap-4">
        <Avatar nombre={solicitud.nombre} size="md" />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-semibold text-gray-900 text-sm">{solicitud.nombre}</p>
              <p className="text-xs text-gray-500 mt-0.5">{solicitud.correo}</p>
            </div>
            <span className="text-xs text-gray-400 tabular-nums flex-shrink-0">{solicitud.fecha}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-gray-600">
            <span>Área: <span className="font-medium text-gray-800">{solicitud.area}</span></span>
            <span className="flex items-center gap-1.5">Rol solicitado: <RolBadge rol={solicitud.rolSolicitado} /></span>
          </div>
          {solicitud.mensaje && (
            <div className="mt-3 px-3 py-2 rounded-lg bg-gray-50 border border-gray-100 text-xs text-gray-600">
              <span className="font-medium text-gray-700">Mensaje: </span>{solicitud.mensaje}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center justify-end gap-3 pt-1 border-t border-gray-50">
        <button
          onClick={() => onRechazar(solicitud)}
          className="px-4 py-2 rounded-lg text-sm font-medium bg-red-600 text-white hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 transition-colors duration-150 active:translate-y-px"
        >Rechazar</button>
        <button
          onClick={() => onAprobar(solicitud)}
          className="px-4 py-2 rounded-lg text-sm font-medium bg-[#0F6E56] text-white hover:bg-[#0d5f49] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6E56] transition-colors duration-150 active:translate-y-px"
        >Aprobar</button>
      </div>
    </div>
  )
}

export default function SolicitudesAccesoPage() {
  const [solicitudes, setSolicitudes] = useState<SolicitudAcceso[]>([])
  const [loading, setLoading] = useState(true)
  const [modalAprobar, setModalAprobar] = useState<SolicitudAcceso | null>(null)
  const [modalRechazar, setModalRechazar] = useState<SolicitudAcceso | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => { setSolicitudes(MOCK_SOLICITUDES); setLoading(false) }, 500)
    return () => clearTimeout(timer)
  }, [])

  const handleAprobar = async (_solicitud: SolicitudAcceso, _rol: Rol) => {
    // PUT /api/usuarios/solicitudes/{id}/aprobar
    setSolicitudes((prev) => prev.filter((s) => s.id !== _solicitud.id))
    setModalAprobar(null)
  }

  const handleRechazar = async (_solicitud: SolicitudAcceso) => {
    // PUT /api/usuarios/solicitudes/{id}/rechazar
    setSolicitudes((prev) => prev.filter((s) => s.id !== _solicitud.id))
    setModalRechazar(null)
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Solicitudes de acceso pendientes</h1>
        {solicitudes.length > 0 && (
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#0F6E56] text-white text-xs font-semibold">
            {solicitudes.length}
          </span>
        )}
      </div>

      {loading ? (
        <div className="flex flex-col gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-5 h-32 animate-pulse">
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-full bg-gray-100" />
                <div className="flex-1 flex flex-col gap-2">
                  <div className="h-4 bg-gray-100 rounded w-1/3" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                  <div className="h-3 bg-gray-100 rounded w-2/3" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : solicitudes.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <EmptyState title="No hay solicitudes pendientes" description="Todas las solicitudes de acceso han sido procesadas." />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {solicitudes.map((s) => (
            <div key={s.id}>
              <SolicitudCard
                solicitud={s}
                onAprobar={(sc) => setModalAprobar(sc)}
                onRechazar={(sc) => setModalRechazar(sc)}
              />
            </div>
          ))}
        </div>
      )}

      {modalAprobar && (
        <AprobarModal
          solicitud={modalAprobar}
          onConfirm={(rol) => handleAprobar(modalAprobar, rol)}
          onCancel={() => setModalAprobar(null)}
        />
      )}
      {modalRechazar && (
        <RechazarModal
          solicitud={modalRechazar}
          onConfirm={() => handleRechazar(modalRechazar)}
          onCancel={() => setModalRechazar(null)}
        />
      )}
    </div>
  )
}

'use client'

import React, { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import api from '@/lib/api'
import { Usuario, Rol, ROL_COLORS } from '@/types/admin'
import {
  Avatar, RolBadge, EstadoBadge, Button, Modal, PageHeader, EmptyState, SkeletonRow,
} from '@/components/ui/AdminUI'

const ROLES: Rol[] = ['Admin', 'Farmacéutico', 'Médico', 'Proveedor']

function mapearRol(rolRaw: string): Rol {
  const r = (rolRaw || '').toLowerCase()
  if (r.includes('admin')) return 'Admin'
  if (r.includes('farm')) return 'Farmacéutico'
  if (r.includes('med')) return 'Médico'
  if (r.includes('prov')) return 'Proveedor'
  return 'Farmacéutico'
}

function rolABackend(rol: Rol): string {
  switch (rol) {
    case 'Admin': return 'admin'
    case 'Farmacéutico': return 'farmaceutico'
    case 'Médico': return 'medico'
    case 'Proveedor': return 'proveedor'
  }
}

function StatCard({ rol, count }: { rol: Rol; count: number }) {
  const { hex } = ROL_COLORS[rol]
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-4 shadow-sm">
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
        style={{ backgroundColor: hex }}
      >
        {count}
      </div>
      <div>
        <p className="text-xs text-gray-500">Total</p>
        <p className="text-sm font-medium text-gray-800">{rol}</p>
      </div>
    </div>
  )
}

function ConfirmDesactivarModal({
  usuario,
  onConfirm,
  onCancel,
}: {
  usuario: Usuario
  onConfirm: () => void
  onCancel: () => void
}) {
  const esActivo = usuario.estado === 'activo'
  return (
    <Modal
      open
      onClose={onCancel}
      title={esActivo ? 'Confirmar desactivación' : 'Confirmar reactivación'}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel}>Cancelar</Button>
          <Button variant={esActivo ? 'danger' : 'primary'} onClick={onConfirm}>
            {esActivo ? 'Desactivar' : 'Reactivar'}
          </Button>
        </>
      }
    >
      <p className="text-sm text-gray-600">
        {esActivo ? '¿Desactivar la cuenta de ' : '¿Reactivar la cuenta de '}
        <span className="font-semibold text-gray-900">{usuario.nombre}</span>?
      </p>
    </Modal>
  )
}
export default function GestionUsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [loading, setLoading] = useState(true)
  const [busqueda, setBusqueda] = useState('')
  const [filtroRol, setFiltroRol] = useState<string>('todos')
  const [confirmDesactivar, setConfirmDesactivar] = useState<Usuario | null>(null)

  const cargarUsuarios = useCallback(async () => {
    setLoading(true)
    try {
      const r = await api.get('/admin/usuarios', { params: { size: 100 } })
      const lista = r.data?.data?.content ?? r.data?.content ?? r.data?.data ?? []
      const mapeados: Usuario[] = (Array.isArray(lista) ? lista : []).map((u: any) => ({
        id: String(u.id),
        nombre: u.nombre || 'Sin nombre',
        correo: u.correo || '',
        rol: mapearRol(u.rol),
        area: u.area || 'General',
        estado: u.activo === false || u.estado === 'inactivo' ? 'inactivo' : 'activo',
        ultimoAcceso: u.ultimoAcceso ? String(u.ultimoAcceso).replace('T', ' ').slice(0, 16) : '—',
        fechaCreacion: u.fechaCreacion ? String(u.fechaCreacion).slice(0, 10) : '',
        fotoPerfil: u.fotoPerfil || undefined,
      }))
      setUsuarios(mapeados)
    } catch {
      setUsuarios([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    cargarUsuarios()
  }, [cargarUsuarios])

  const handleDesactivar = useCallback(async (usuario: Usuario) => {
    const nuevoActivo = usuario.estado !== 'activo'
    try {
      await api.put(`/admin/usuarios/${usuario.id}`, {
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: rolABackend(usuario.rol),
        area: usuario.area,
        activo: nuevoActivo,
      })
      setUsuarios((prev) =>
        prev.map((u) =>
          u.id === usuario.id ? { ...u, estado: nuevoActivo ? 'activo' : 'inactivo' } : u
        )
      )
    } catch {
      alert('No se pudo actualizar el estado del usuario en el servidor.')
    } finally {
      setConfirmDesactivar(null)
    }
  }, [])

  const filtrados = usuarios.filter((u) => {
    const q = busqueda.toLowerCase()
    const matchQ = !q || u.nombre.toLowerCase().includes(q) || u.correo.toLowerCase().includes(q)
    const matchRol = filtroRol === 'todos' || u.rol === filtroRol
    return matchQ && matchRol
  })

  const conteosPorRol = ROLES.reduce<Record<Rol, number>>(
    (acc, rol) => { acc[rol] = usuarios.filter((u) => u.rol === rol).length; return acc },
    { Admin: 0, 'Farmacéutico': 0, 'Médico': 0, Proveedor: 0 }
  )

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <PageHeader
        title="Gestión de usuarios"
        actions={
          <Link href="/dashboard/admin/usuarios/nuevo">
            <Button>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="mr-1.5" aria-hidden="true">
                <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              Crear usuario
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {ROLES.map((rol) => (<div key={rol}><StatCard rol={rol} count={conteosPorRol[rol]} /></div>))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="6.5" cy="6.5" r="4" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M11 11l2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <input
            type="search"
            placeholder="Buscar por nombre o correo…"
            value={busqueda}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBusqueda(e.target.value)}
            className="w-full h-9 pl-9 pr-3 rounded-lg text-sm border border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 focus-visible:outline-2 focus-visible:outline-[#0F6E56] focus-visible:border-transparent"
          />
        </div>
        <select
          value={filtroRol}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFiltroRol(e.target.value)}
          className="h-9 px-3 rounded-lg text-sm border border-gray-200 bg-white text-gray-700 focus-visible:outline-2 focus-visible:outline-[#0F6E56] focus-visible:border-transparent w-full sm:w-48"
        >
          <option value="todos">Todos los roles</option>
          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {['Usuario', 'Rol', 'Área', 'Estado', 'Último acceso', 'Acciones'].map((h, i) => (
                  <th key={h} className={`px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide ${i === 5 ? 'text-right' : 'text-left'}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} />)
              ) : filtrados.length === 0 ? (
                <tr><td colSpan={6}><EmptyState title="Sin usuarios" description="No hay usuarios que coincidan con tu búsqueda." /></td></tr>
              ) : (
                filtrados.map((usuario) => (
                  <tr key={usuario.id} className="hover:bg-gray-50 transition-colors duration-100">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar nombre={usuario.nombre} foto={usuario.fotoPerfil} size="sm" />
                        <div>
                          <p className="font-medium text-gray-900">{usuario.nombre}</p>
                          <p className="text-xs text-gray-500">{usuario.correo}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><RolBadge rol={usuario.rol} /></td>
                    <td className="px-4 py-3 text-gray-600">{usuario.area}</td>
                    <td className="px-4 py-3"><EstadoBadge estado={usuario.estado} /></td>
                    <td className="px-4 py-3 text-gray-500 tabular-nums text-xs">{usuario.ultimoAcceso ?? '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/dashboard/admin/usuarios/${usuario.id}`}>
                          <button className="p-1.5 rounded-md text-gray-400 hover:text-[#0F6E56] hover:bg-green-50 focus-visible:outline-2 focus-visible:outline-[#0F6E56] transition-colors duration-150" aria-label={`Editar ${usuario.nombre}`}>
                            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true"><path d="M10.5 2.5l2 2-8 8H2.5v-2l8-8z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/></svg>
                          </button>
                        </Link>
                        <button
                          onClick={() => setConfirmDesactivar(usuario)}
                          className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-500 transition-colors duration-150"
                          aria-label={usuario.estado === 'activo' ? `Desactivar ${usuario.nombre}` : `Reactivar ${usuario.nombre}`}
                        >
                          <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
                            <circle cx="7.5" cy="7.5" r="5.5" stroke="currentColor" strokeWidth="1.2"/>
                            <path d="M5 7.5h5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {confirmDesactivar && (
        <ConfirmDesactivarModal
          usuario={confirmDesactivar}
          onConfirm={() => handleDesactivar(confirmDesactivar)}
          onCancel={() => setConfirmDesactivar(null)}
        />
      )}
    </div>
  )
}
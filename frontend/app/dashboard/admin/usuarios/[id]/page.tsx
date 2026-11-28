'use client'
// app/dashboard/admin/usuarios/[id]/page.tsx — Crear / Editar Usuario

import React, { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Usuario, Rol } from '@/types/admin'
import { Avatar, Button } from '@/components/ui/AdminUI'

const MOCK_USER: Usuario = {
  id: '1', nombre: 'Roberto Díaz', correo: 'robertodiaz@hospital.org',
  rol: 'Admin', area: 'Dirección General', estado: 'activo',
  ultimoAcceso: '2023-10-27 10:15', fechaCreacion: '2023-01-15',
}

const ROLES: Rol[] = ['Admin', 'Farmacéutico', 'Médico', 'Proveedor']

function PasswordInput({ label, value, onChange, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string
}) {
  const [show, setShow] = useState(false)
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete="new-password"
          className="w-full h-9 px-3 pr-10 rounded-lg text-sm border border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 focus-visible:outline-2 focus-visible:outline-[#0F6E56] focus-visible:border-transparent transition-colors duration-150"
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-gray-400 hover:text-gray-600 focus-visible:outline-2 focus-visible:outline-[#0F6E56] rounded"
          aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M2 8s2.5-4.5 6-4.5S14 8 14 8s-2.5 4.5-6 4.5S2 8 2 8z" stroke="currentColor" strokeWidth="1.2"/>
            <circle cx="8" cy="8" r="1.5" stroke="currentColor" strokeWidth="1.2"/>
          </svg>
        </button>
      </div>
    </div>
  )
}

interface FormState {
  nombre: string; correo: string; rol: Rol; area: string
  estado: 'activo' | 'inactivo'; contrasena: string; confirmarContrasena: string
}

export default function CrearEditarUsuarioPage() {
  const params = useParams()
  const router = useRouter()
  const isNuevo = params.id === 'nuevo'
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [loading, setLoading] = useState(!isNuevo)
  const [saving, setSaving] = useState(false)
  const [fotoPreview, setFotoPreview] = useState<string | undefined>(undefined)

  const [form, setForm] = useState<FormState>({
    nombre: '', correo: '', rol: 'Farmacéutico', area: '',
    estado: 'activo', contrasena: '', confirmarContrasena: '',
  })

  const [metadatos, setMetadatos] = useState({ ultimoAcceso: '', fechaCreacion: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!isNuevo) {
      const timer = setTimeout(() => {
        setForm({
          nombre: MOCK_USER.nombre, correo: MOCK_USER.correo, rol: MOCK_USER.rol,
          area: MOCK_USER.area, estado: MOCK_USER.estado, contrasena: '', confirmarContrasena: '',
        })
        setMetadatos({ ultimoAcceso: MOCK_USER.ultimoAcceso ?? '', fechaCreacion: MOCK_USER.fechaCreacion })
        setLoading(false)
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [isNuevo])

  function handleFotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setFotoPreview(ev.target?.result as string)
    reader.readAsDataURL(file)
  }

  function validate(): boolean {
    const e: Record<string, string> = {}
    if (!form.nombre.trim()) e.nombre = 'El nombre es requerido'
    if (!form.correo.trim()) e.correo = 'El correo es requerido'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.correo)) e.correo = 'Correo inválido'
    if (!form.area.trim()) e.area = 'El área es requerida'
    if (isNuevo) {
      if (!form.contrasena) e.contrasena = 'La contraseña temporal es requerida'
      else if (form.contrasena.length < 8) e.contrasena = 'Mínimo 8 caracteres'
      if (form.contrasena !== form.confirmarContrasena) e.confirmarContrasena = 'Las contraseñas no coinciden'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    await new Promise((r) => setTimeout(r, 800))
    setSaving(false)
    router.push('/dashboard/admin/usuarios')
  }

  if (loading) {
    return (
      <div className="p-6 max-w-2xl mx-auto animate-pulse flex flex-col gap-4">
        <div className="h-7 w-48 bg-gray-100 rounded" />
        <div className="bg-white rounded-xl border border-gray-100 p-6 flex flex-col gap-4">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-9 bg-gray-100 rounded-lg" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-xl font-semibold text-gray-900 mb-6">
        {isNuevo ? 'Crear nuevo usuario' : 'Editar usuario'}
      </h1>

      <form onSubmit={handleSubmit} noValidate>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 flex flex-col gap-6">

          {/* Foto + Estado */}
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="flex flex-col items-center gap-3">
              <div className="relative">
                <Avatar nombre={form.nombre || 'AB'} foto={fotoPreview} size="xl" />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-white border border-gray-200 shadow flex items-center justify-center text-gray-500 hover:text-[#0F6E56] hover:border-[#0F6E56] focus-visible:outline-2 focus-visible:outline-[#0F6E56] transition-colors duration-150"
                  aria-label="Subir foto de perfil"
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path d="M12 9v2a1 1 0 01-1 1H3a1 1 0 01-1-1V9M7 2v7M4.5 4.5L7 2l2.5 2.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFotoChange} className="hidden" aria-label="Subir foto de perfil" />
              </div>
              <span className="text-xs text-gray-400">Foto de perfil</span>
            </div>

            <div className="flex-1 flex flex-col gap-4">
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Estado</p>
                <div className="flex rounded-lg border border-gray-200 overflow-hidden">
                  {(['activo', 'inactivo'] as const).map((est) => (
                    <button
                      key={est}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, estado: est }))}
                      className={`flex-1 px-4 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#0F6E56] capitalize ${
                        form.estado === est ? 'bg-[#0F6E56] text-white' : 'bg-white text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      {est.charAt(0).toUpperCase() + est.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              {!isNuevo && (
                <div className="text-xs text-gray-500 flex flex-col gap-1">
                  {metadatos.ultimoAcceso && <p><span className="font-medium text-gray-600">Última sesión:</span> {metadatos.ultimoAcceso}</p>}
                  <p><span className="font-medium text-gray-600">Fecha de creación:</span> {metadatos.fechaCreacion}</p>
                </div>
              )}
            </div>
          </div>

          {/* Campos */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Nombre */}
            <div className="sm:col-span-2 flex flex-col gap-1">
              <label htmlFor="nombre" className="text-sm font-medium text-gray-700">Nombre completo</label>
              <input id="nombre" type="text" value={form.nombre}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, nombre: e.target.value }))}
                placeholder="Nombre completo"
                className={`h-9 px-3 rounded-lg text-sm border bg-white text-gray-900 placeholder:text-gray-400 focus-visible:outline-2 focus-visible:outline-[#0F6E56] focus-visible:border-transparent transition-colors duration-150 ${errors.nombre ? 'border-red-400' : 'border-gray-200'}`}
              />
              {errors.nombre && <p className="text-xs text-red-600">{errors.nombre}</p>}
            </div>
            {/* Correo */}
            <div className="sm:col-span-2 flex flex-col gap-1">
              <label htmlFor="correo" className="text-sm font-medium text-gray-700">Correo institucional</label>
              <input id="correo" type="email" value={form.correo}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, correo: e.target.value }))}
                placeholder="usuario@hospital.org"
                className={`h-9 px-3 rounded-lg text-sm border bg-white text-gray-900 placeholder:text-gray-400 focus-visible:outline-2 focus-visible:outline-[#0F6E56] focus-visible:border-transparent transition-colors duration-150 ${errors.correo ? 'border-red-400' : 'border-gray-200'}`}
              />
              {errors.correo && <p className="text-xs text-red-600">{errors.correo}</p>}
            </div>
            {/* Rol */}
            <div className="flex flex-col gap-1">
              <label htmlFor="rol" className="text-sm font-medium text-gray-700">Rol</label>
              <select id="rol" value={form.rol}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setForm((f) => ({ ...f, rol: e.target.value as Rol }))}
                className="h-9 px-3 rounded-lg text-sm border border-gray-200 bg-white text-gray-900 focus-visible:outline-2 focus-visible:outline-[#0F6E56] focus-visible:border-transparent transition-colors duration-150"
              >
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            {/* Área */}
            <div className="flex flex-col gap-1">
              <label htmlFor="area" className="text-sm font-medium text-gray-700">Área o departamento</label>
              <input id="area" type="text" value={form.area}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, area: e.target.value }))}
                placeholder="Área o departamento"
                className={`h-9 px-3 rounded-lg text-sm border bg-white text-gray-900 placeholder:text-gray-400 focus-visible:outline-2 focus-visible:outline-[#0F6E56] focus-visible:border-transparent transition-colors duration-150 ${errors.area ? 'border-red-400' : 'border-gray-200'}`}
              />
              {errors.area && <p className="text-xs text-red-600">{errors.area}</p>}
            </div>
          </div>

          {/* Contraseña temporal — solo creación */}
          {isNuevo && (
            <div className="border-t border-gray-100 pt-5">
              <p className="text-sm font-medium text-gray-700 mb-3">Contraseña temporal</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <PasswordInput label="Contraseña temporal" value={form.contrasena} onChange={(v) => setForm((f) => ({ ...f, contrasena: v }))} placeholder="Mínimo 8 caracteres" />
                <PasswordInput label="Confirmar contraseña" value={form.confirmarContrasena} onChange={(v) => setForm((f) => ({ ...f, confirmarContrasena: v }))} placeholder="Repite la contraseña" />
              </div>
              {errors.contrasena && <p className="text-xs text-red-600 mt-1">{errors.contrasena}</p>}
              {errors.confirmarContrasena && <p className="text-xs text-red-600 mt-1">{errors.confirmarContrasena}</p>}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 mt-5">
          <Button type="button" variant="secondary" onClick={() => router.push('/dashboard/admin/usuarios')}>Cancelar</Button>
          <Button type="submit" loading={saving}>Guardar</Button>
        </div>
      </form>
    </div>
  )
}

'use client'

import React, { useState, useEffect, useRef } from 'react'
import api from '@/lib/api'
import { Avatar, Button } from '@/components/ui/AdminUI'

const ROL_LABELS: Record<string, string> = {
  admin: 'Administrador',
  farmaceutico: 'Farmacéutico',
  medico: 'Médico',
  proveedor: 'Proveedor',
}

function PasswordField({ label, value, onChange, id }: {
  label: string; value: string; onChange: (v: string) => void; id: string
}) {
  const [show, setShow] = useState(false)
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-gray-700">{label}</label>
      <div className="relative">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-9 px-3 pr-10 rounded-lg text-sm border border-gray-200 bg-white text-gray-900 focus-visible:outline-2 focus-visible:outline-[#0F6E56]"
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-gray-400 hover:text-gray-600"
        >
          {show ? 'Ocultar' : 'Ver'}
        </button>
      </div>
    </div>
  )
}

export default function MiPerfilPage() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [userId, setUserId] = useState<string>('')
  const [correo, setCorreo] = useState<string>('')
  const [rol, setRol] = useState<string>('')
  const [fechaIngreso, setFechaIngreso] = useState<string>('—')
  const [fotoPreview, setFotoPreview] = useState<string | undefined>(undefined)
  const [datosPersonales, setDatosPersonales] = useState({ nombre: '', area: '' })
  const [password, setPassword] = useState({ actual: '', nueva: '', confirmar: '' })
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [mensaje, setMensaje] = useState<{ tipo: 'ok' | 'err'; texto: string } | null>(null)

  useEffect(() => {
    const rawUser = sessionStorage.getItem('user') || localStorage.getItem('user')
    if (rawUser) {
      try {
        const u = JSON.parse(rawUser)
        setUserId(String(u.id || ''))
        setCorreo(u.correo || '')
        setRol(u.rol || '')
        setDatosPersonales({ nombre: u.nombre || '', area: u.area || 'General' })
        const savedFoto = localStorage.getItem(`abastiq_foto_${u.correo}`)
        if (u.fotoPerfil) setFotoPreview(u.fotoPerfil); else if (savedFoto) setFotoPreview(savedFoto)
      } catch {}
    }

    api.get('/auth/me')
      .then((r) => {
        const u = r.data?.data
        if (!u) return
        setUserId(String(u.id || ''))
        setCorreo(u.correo || '')
        setRol(u.rol || '')
        setFechaIngreso(u.fechaCreacion ? String(u.fechaCreacion).slice(0, 10) : '—')
        setDatosPersonales({ nombre: u.nombre || '', area: u.area || 'General' })
        const savedFoto = localStorage.getItem(`abastiq_foto_${u.correo}`)
        if (u.fotoPerfil) setFotoPreview(u.fotoPerfil); else if (savedFoto) setFotoPreview(savedFoto)
      })
      .catch(() => {})
  }, [])

  function handleFotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const max = 240
        const scale = Math.min(1, max / Math.max(img.width, img.height))
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height)
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82)
        setFotoPreview(dataUrl)
        if (correo) localStorage.setItem(`abastiq_foto_${correo}`, dataUrl)
      }
      img.src = ev.target?.result as string
    }
    reader.readAsDataURL(file)
  }

  function validatePassword(): boolean {
    const e: Record<string, string> = {}
    if (password.nueva && password.nueva.length < 6) e.nueva = 'Mínimo 6 caracteres'
    if (password.nueva && password.nueva !== password.confirmar) e.confirmar = 'Las contraseñas no coinciden'
    if (password.nueva && !password.actual) e.actual = 'Ingresa tu contraseña actual'
    setPasswordErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleGuardar() {
    setMensaje(null)
    if (password.nueva && !validatePassword()) return
    setSaving(true)
    try {
      const res = await api.put('/auth/perfil', {
        nombre: datosPersonales.nombre,
        area: datosPersonales.area, fotoPerfil: fotoPreview || null,
        passwordActual: password.actual || null,
        passwordNueva: password.nueva || null,
      })
      const actualizado = res.data?.data
      if (actualizado) {
        const prevRaw = sessionStorage.getItem('user')
        const prevObj = prevRaw ? JSON.parse(prevRaw) : {}
        sessionStorage.setItem('user', JSON.stringify({ ...prevObj, ...actualizado }))
      }
      if (correo && fotoPreview) {
        localStorage.setItem(`abastiq_foto_${correo}`, fotoPreview)
      }
      setPassword({ actual: '', nueva: '', confirmar: '' })
      window.dispatchEvent(new Event('abastiq-profile-updated')); setMensaje({ tipo: 'ok', texto: 'Perfil actualizado correctamente.' })
    } catch (err: any) {
      setMensaje({
        tipo: 'err',
        texto: err?.response?.data?.error || 'No se pudieron guardar los cambios.',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Mi perfil</h1>

      {mensaje && (
        <div className={`mb-4 px-4 py-3 rounded-lg text-sm ${mensaje.tipo === 'ok' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {mensaje.texto}
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <div className="relative flex-shrink-0">
            <Avatar nombre={datosPersonales.nombre || 'Usuario'} foto={fotoPreview} size="xl" />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-white border border-gray-200 shadow flex items-center justify-center text-gray-600 hover:text-[#0F6E56] hover:border-[#0F6E56]"
              title="Subir foto de perfil"
            >
              +
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFotoChange} className="hidden" />
          </div>

          <div className="text-center sm:text-left">
            <h2 className="text-lg font-semibold text-gray-900">{datosPersonales.nombre || 'Cargando...'}</h2>
            <div className="flex flex-col gap-1 mt-1.5 text-sm text-gray-500">
              <p>Correo: <span className="text-gray-700">{correo || '—'}</span></p>
              <p>Rol: <span className="text-gray-700">{ROL_LABELS[rol.toLowerCase()] || rol || '—'}</span></p>
              <p>Área: <span className="text-gray-700">{datosPersonales.area || 'General'}</span></p>
              <p>Fecha de ingreso: <span className="text-gray-700">{fechaIngreso}</span></p>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-5">
          <p className="text-sm font-semibold text-gray-800 mb-4">Editar datos personales</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="nombre-perfil" className="text-sm font-medium text-gray-700">Nombre completo</label>
              <input
                id="nombre-perfil"
                type="text"
                value={datosPersonales.nombre}
                onChange={(e) => setDatosPersonales((d) => ({ ...d, nombre: e.target.value }))}
                className="h-9 px-3 rounded-lg text-sm border border-gray-200 bg-white text-gray-900 focus-visible:outline-2 focus-visible:outline-[#0F6E56]"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="area-perfil" className="text-sm font-medium text-gray-700">Área</label>
              <input
                id="area-perfil"
                type="text"
                value={datosPersonales.area}
                onChange={(e) => setDatosPersonales((d) => ({ ...d, area: e.target.value }))}
                className="h-9 px-3 rounded-lg text-sm border border-gray-200 bg-white text-gray-900 focus-visible:outline-2 focus-visible:outline-[#0F6E56]"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-5">
          <p className="text-sm font-semibold text-gray-800 mb-4">Cambiar contraseña</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <PasswordField id="pwd-actual" label="Contraseña actual" value={password.actual} onChange={(v) => setPassword((p) => ({ ...p, actual: v }))} />
              {passwordErrors.actual && <p className="text-xs text-red-600 mt-1">{passwordErrors.actual}</p>}
            </div>
            <div>
              <PasswordField id="pwd-nueva" label="Nueva contraseña" value={password.nueva} onChange={(v) => setPassword((p) => ({ ...p, nueva: v }))} />
              {passwordErrors.nueva && <p className="text-xs text-red-600 mt-1">{passwordErrors.nueva}</p>}
            </div>
            <div>
              <PasswordField id="pwd-confirmar" label="Confirmar contraseña" value={password.confirmar} onChange={(v) => setPassword((p) => ({ ...p, confirmar: v }))} />
              {passwordErrors.confirmar && <p className="text-xs text-red-600 mt-1">{passwordErrors.confirmar}</p>}
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={handleGuardar} loading={saving}>Guardar cambios</Button>
        </div>
      </div>
    </div>
  )
}
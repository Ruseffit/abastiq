'use client'

import React, { useState, useEffect, useRef } from 'react'
import api from '@/lib/api'
import { Avatar, Button } from '@/components/ui/AdminUI'

const ROL_LABELS: Record<string, string> = {
  admin: 'Administrador',
  farmaceutico: 'Farmaceutico',
  medico: 'Medico',
  proveedor: 'Proveedor',
}

const ROL_COLORS: Record<string, { bg: string; text: string }> = {
  admin:        { bg: '#dcfce7', text: '#166534' },
  farmaceutico: { bg: '#d1fae5', text: '#065f46' },
  medico:       { bg: '#dbeafe', text: '#1e40af' },
  proveedor:    { bg: '#fef9c3', text: '#854d0e' },
}

function PasswordField({ label, value, onChange, id }: {
  label: string; value: string; onChange: (v: string) => void; id: string
}) {
  const [show, setShow] = useState(false)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <label htmlFor={id} style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{label}</label>
      <div style={{ position: 'relative' }}>
        <input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: '100%', height: 40, padding: '0 40px 0 12px',
            borderRadius: 8, border: '1px solid #d1d5db',
            fontSize: 14, color: '#111827', background: 'white',
            boxSizing: 'border-box', outline: 'none',
          }}
        />
        <button
          type="button"
          onClick={() => setShow(v => !v)}
          style={{
            position: 'absolute', right: 10, top: '50%',
            transform: 'translateY(-50%)',
            background: 'none', border: 'none',
            fontSize: 12, color: '#6b7280', cursor: 'pointer', fontWeight: 600,
          }}
        >
          {show ? 'Ocultar' : 'Ver'}
        </button>
      </div>
    </div>
  )
}

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
      <span style={{ fontSize: 18 }}>{icon}</span>
      <div>
        <p style={{ fontSize: 11, color: '#9ca3af', margin: 0, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
        <p style={{ fontSize: 14, color: '#111827', margin: '2px 0 0', fontWeight: 600 }}>{value || '—'}</p>
      </div>
    </div>
  )
}

export default function MiPerfilPage() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [correo, setCorreo] = useState('')
  const [rol, setRol] = useState('')
  const [fechaIngreso, setFechaIngreso] = useState('—')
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
        setCorreo(u.correo || '')
        setRol(u.rol || '')
        setDatosPersonales({ nombre: u.nombre || '', area: u.area || 'General' })
        const savedFoto = localStorage.getItem(`abastiq_foto_${u.correo}`)
        if (u.fotoPerfil) setFotoPreview(u.fotoPerfil)
        else if (savedFoto) setFotoPreview(savedFoto)
      } catch {}
    }
    api.get('/auth/me')
      .then(r => {
        const u = r.data?.data
        if (!u) return
        setCorreo(u.correo || '')
        setRol(u.rol || '')
        setFechaIngreso(u.fechaCreacion ? String(u.fechaCreacion).slice(0, 10) : '—')
        setDatosPersonales({ nombre: u.nombre || '', area: u.area || 'General' })
        const savedFoto = localStorage.getItem(`abastiq_foto_${u.correo}`)
        if (u.fotoPerfil) setFotoPreview(u.fotoPerfil)
        else if (savedFoto) setFotoPreview(savedFoto)
      })
      .catch(() => {})
  }, [])

  function handleFotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const max = 240
        const scale = Math.min(1, max / Math.max(img.width, img.height))
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height)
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
    if (password.nueva && password.nueva.length < 6) e.nueva = 'Minimo 6 caracteres'
    if (password.nueva && password.nueva !== password.confirmar) e.confirmar = 'Las contrasenas no coinciden'
    if (password.nueva && !password.actual) e.actual = 'Ingresa tu contrasena actual'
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
        area: datosPersonales.area,
        fotoPerfil: fotoPreview || null,
        passwordActual: password.actual || null,
        passwordNueva: password.nueva || null,
      })
      const actualizado = res.data?.data
      if (actualizado) {
        const prevRaw = sessionStorage.getItem('user')
        const prevObj = prevRaw ? JSON.parse(prevRaw) : {}
        sessionStorage.setItem('user', JSON.stringify({ ...prevObj, ...actualizado }))
      }
      if (correo && fotoPreview) localStorage.setItem(`abastiq_foto_${correo}`, fotoPreview)
      setPassword({ actual: '', nueva: '', confirmar: '' })
      window.dispatchEvent(new Event('abastiq-profile-updated'))
      setMensaje({ tipo: 'ok', texto: 'Perfil actualizado correctamente.' })
    } catch (err: any) {
      setMensaje({ tipo: 'err', texto: err?.response?.data?.error || 'No se pudieron guardar los cambios.' })
    } finally {
      setSaving(false)
    }
  }

  const rolColor = ROL_COLORS[rol.toLowerCase()] ?? { bg: '#f3f4f6', text: '#374151' }
  const iniciales = datosPersonales.nombre.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()

  return (
    <div style={{ padding: '32px', fontFamily: 'var(--font-sans)', maxWidth: 900, margin: '0 auto' }}>

      {mensaje && (
        <div style={{
          marginBottom: 20, padding: '12px 16px', borderRadius: 10, fontSize: 14,
          background: mensaje.tipo === 'ok' ? '#f0fdf4' : '#fef2f2',
          color: mensaje.tipo === 'ok' ? '#166534' : '#dc2626',
          border: `1px solid ${mensaje.tipo === 'ok' ? '#bbf7d0' : '#fecaca'}`,
        }}>
          {mensaje.tipo === 'ok' ? '✅ ' : '❌ '}{mensaje.texto}
        </div>
      )}

      {/* BANNER HERO */}
      <div style={{
        background: 'linear-gradient(135deg, #0F6E56 0%, #1a9e7a 60%, #22c997 100%)',
        borderRadius: 20,
        padding: '32px 36px',
        marginBottom: 24,
        display: 'flex',
        alignItems: 'center',
        gap: 28,
        position: 'relative',
        overflow: 'hidden',
        color: 'white',
      }}>
        {/* Círculos decorativos */}
        <div style={{ position: 'absolute', right: -30, top: -30, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
        <div style={{ position: 'absolute', right: 80, bottom: -50, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />

        {/* Avatar */}
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <div style={{
            width: 88, height: 88, borderRadius: '50%',
            background: fotoPreview ? 'transparent' : 'rgba(255,255,255,0.25)',
            border: '3px solid rgba(255,255,255,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28, fontWeight: 800, color: 'white', overflow: 'hidden',
          }}>
            {fotoPreview
              ? <img src={fotoPreview} alt="foto" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : iniciales || 'U'}
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            style={{
              position: 'absolute', bottom: 0, right: 0,
              width: 28, height: 28, borderRadius: '50%',
              background: 'white', border: 'none',
              fontSize: 16, cursor: 'pointer', color: '#0F6E56',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            }}
          >+</button>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFotoChange} style={{ display: 'none' }} />
        </div>

        {/* Info */}
        <div style={{ position: 'relative' }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 6px', lineHeight: 1.2 }}>
            {datosPersonales.nombre || 'Cargando...'}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span style={{
              background: 'rgba(255,255,255,0.2)', borderRadius: 20,
              padding: '3px 12px', fontSize: 13, fontWeight: 600,
            }}>
              {ROL_LABELS[rol.toLowerCase()] || rol || '—'}
            </span>
            <span style={{ fontSize: 13, opacity: 0.8 }}>•</span>
            <span style={{ fontSize: 13, opacity: 0.85 }}>{correo}</span>
          </div>
          <p style={{ fontSize: 13, opacity: 0.75, margin: '8px 0 0' }}>
            Area: {datosPersonales.area || 'General'} · Ingreso: {fechaIngreso}
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 20 }}>

        {/* COLUMNA IZQUIERDA — Resumen */}
        <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: 16, padding: 24 }}>
          <h2 style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 16 }}>Informacion de cuenta</h2>
          <InfoRow icon="👤" label="Nombre" value={datosPersonales.nombre} />
          <InfoRow icon="📧" label="Correo" value={correo} />
          <InfoRow icon="🏷️" label="Rol" value={ROL_LABELS[rol.toLowerCase()] || rol} />
          <InfoRow icon="🏥" label="Area" value={datosPersonales.area || 'General'} />
          <InfoRow icon="📅" label="Fecha de ingreso" value={fechaIngreso} />
        </div>

        {/* COLUMNA DERECHA — Editar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Datos personales */}
          <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: 16, padding: 24 }}>
            <h2 style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 16 }}>
              ✏️ Editar datos personales
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>Nombre completo</label>
                <input
                  type="text"
                  value={datosPersonales.nombre}
                  onChange={e => setDatosPersonales(d => ({ ...d, nombre: e.target.value }))}
                  style={{
                    height: 40, padding: '0 12px', borderRadius: 8,
                    border: '1px solid #d1d5db', fontSize: 14,
                    color: '#111827', outline: 'none',
                  }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>Area</label>
                <input
                  type="text"
                  value={datosPersonales.area}
                  onChange={e => setDatosPersonales(d => ({ ...d, area: e.target.value }))}
                  style={{
                    height: 40, padding: '0 12px', borderRadius: 8,
                    border: '1px solid #d1d5db', fontSize: 14,
                    color: '#111827', outline: 'none',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Cambiar contraseña */}
          <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: 16, padding: 24 }}>
            <h2 style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 16 }}>
              🔒 Cambiar contrasena
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              <div>
                <PasswordField id="pwd-actual" label="Contrasena actual" value={password.actual} onChange={v => setPassword(p => ({ ...p, actual: v }))} />
                {passwordErrors.actual && <p style={{ fontSize: 12, color: '#dc2626', margin: '4px 0 0' }}>{passwordErrors.actual}</p>}
              </div>
              <div>
                <PasswordField id="pwd-nueva" label="Nueva contrasena" value={password.nueva} onChange={v => setPassword(p => ({ ...p, nueva: v }))} />
                {passwordErrors.nueva && <p style={{ fontSize: 12, color: '#dc2626', margin: '4px 0 0' }}>{passwordErrors.nueva}</p>}
              </div>
              <div>
                <PasswordField id="pwd-confirmar" label="Confirmar contrasena" value={password.confirmar} onChange={v => setPassword(p => ({ ...p, confirmar: v }))} />
                {passwordErrors.confirmar && <p style={{ fontSize: 12, color: '#dc2626', margin: '4px 0 0' }}>{passwordErrors.confirmar}</p>}
              </div>
            </div>
          </div>

          {/* Botón guardar */}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={handleGuardar}
              disabled={saving}
              style={{
                height: 44, padding: '0 32px',
                background: saving ? '#9ca3af' : '#0F6E56',
                color: 'white', border: 'none', borderRadius: 10,
                fontSize: 15, fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer',
                boxShadow: saving ? 'none' : '0 4px 12px rgba(15,110,86,0.3)',
                transition: 'background 0.2s',
              }}
            >
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
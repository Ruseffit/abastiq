'use client'
// components/ui/AdminUI.tsx — Abastiq shared primitives

import React from 'react'
import { Rol, ROL_COLORS } from '@/types/admin'

// ─── Avatar ──────────────────────────────────────────────────────────────────

interface AvatarProps {
  nombre: string
  foto?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const AVATAR_SIZES = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-lg',
  xl: 'w-24 h-24 text-3xl',
}

export function Avatar({ nombre, foto, size = 'md', className = '' }: AvatarProps) {
  const initials = nombre
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()

  if (foto) {
    return (
      <img
        src={foto}
        alt={nombre}
        width={96}
        height={96}
        className={`${AVATAR_SIZES[size]} rounded-full object-cover ${className}`}
      />
    )
  }

  return (
    <div
      className={`${AVATAR_SIZES[size]} rounded-full bg-[#0F6E56] text-white font-semibold flex items-center justify-center select-none flex-shrink-0 ${className}`}
      aria-label={nombre}
    >
      {initials}
    </div>
  )
}

// ─── RolBadge ────────────────────────────────────────────────────────────────

export function RolBadge({ rol }: { rol: Rol }) {
  const { bg, text } = ROL_COLORS[rol]
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bg} ${text}`}>
      {rol}
    </span>
  )
}

// ─── EstadoBadge ─────────────────────────────────────────────────────────────

export function EstadoBadge({ estado }: { estado: 'activo' | 'inactivo' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
        estado === 'activo'
          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
          : 'bg-gray-100 text-gray-500 ring-1 ring-gray-200'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${estado === 'activo' ? 'bg-emerald-500' : 'bg-gray-400'}`} />
      {estado === 'activo' ? 'Activo' : 'Inactivo'}
    </span>
  )
}

// ─── ResultadoBadge ──────────────────────────────────────────────────────────

export function ResultadoBadge({ resultado }: { resultado: 'exitoso' | 'error' }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        resultado === 'exitoso'
          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
          : 'bg-red-50 text-red-700 ring-1 ring-red-200'
      }`}
    >
      {resultado === 'exitoso' ? 'Éxito' : 'Error'}
    </span>
  )
}

// ─── Modal ───────────────────────────────────────────────────────────────────
// children is optional — callers that only need footer can omit it

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children?: React.ReactNode
  footer?: React.ReactNode
}

export function Modal({ open, onClose, title, children, footer }: ModalProps) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 id="modal-title" className="text-base font-semibold text-gray-900">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6E56] transition-colors duration-150"
            aria-label="Cerrar"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
        {children && <div>{children}</div>}
        {footer && <div className="flex justify-end gap-3 pt-2">{footer}</div>}
      </div>
    </div>
  )
}

// ─── Button ──────────────────────────────────────────────────────────────────

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  size?: 'sm' | 'md'
  loading?: boolean
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center font-medium rounded-lg transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6E56] active:translate-y-px disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none'
  const sizes = { sm: 'px-3 py-1.5 text-sm h-8', md: 'px-4 py-2 text-sm h-9' }
  const variants = {
    primary:   'bg-[#0F6E56] text-white hover:bg-[#0d5f49]',
    secondary: 'bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50',
    danger:    'bg-red-600 text-white hover:bg-red-700',
    ghost:     'text-gray-600 hover:bg-gray-100',
  }

  return (
    <button
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <>
          <svg className="animate-spin -ml-0.5 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
          Guardando…
        </>
      ) : children}
    </button>
  )
}

// ─── Toggle ──────────────────────────────────────────────────────────────────

interface ToggleProps {
  checked: boolean
  onChange: (v: boolean) => void
  label?: string
  id?: string
}

export function Toggle({ checked, onChange, label, id }: ToggleProps) {
  const toggleId = id ?? 'toggle'
  return (
    <div className="flex items-center gap-3">
      <button
        id={toggleId}
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6E56] ${
          checked ? 'bg-[#0F6E56]' : 'bg-gray-200'
        }`}
      >
        <span
          aria-hidden="true"
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition-transform duration-200 ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
      {label && (
        <label htmlFor={toggleId} className="text-sm text-gray-700 cursor-pointer">
          {label}
        </label>
      )}
    </div>
  )
}

// ─── PageHeader ──────────────────────────────────────────────────────────────

export function PageHeader({ title, actions }: { title: string; actions?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <h1 className="text-xl font-semibold text-gray-900 overflow-wrap-break-word min-w-0">
        {title}
      </h1>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </div>
  )
}

// ─── EmptyState ──────────────────────────────────────────────────────────────

export function EmptyState({ title, description, action }: {
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M10 3v14M3 10h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      </div>
      <p className="text-sm font-medium text-gray-700">{title}</p>
      {description && <p className="text-xs text-gray-500 max-w-xs">{description}</p>}
      {action}
    </div>
  )
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

export function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      {Array.from({ length: 7 }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 rounded bg-gray-100 w-full" />
        </td>
      ))}
    </tr>
  )
}

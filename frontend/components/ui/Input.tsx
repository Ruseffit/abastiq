'use client';

import React, { useState } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  iconoIzquierda?: React.ReactNode;
  iconoDerecha?: React.ReactNode;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  opciones: { valor: string; etiqueta: string }[];
  placeholder?: string;
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: React.ReactNode;
  error?: string;
  hint?: string;
}

export function Input({ label, error, hint, iconoIzquierda, iconoDerecha, id, style, ...rest }: InputProps) {
  const [focused, setFocused] = useState(false);
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
      {label && <label htmlFor={inputId} style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--color-neutral-700)' }}>{label}</label>}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {iconoIzquierda && <span style={{ position: 'absolute', top: '50%', transform: 'translateY(-50%)', left: '10px', color: 'var(--color-neutral-500)', pointerEvents: 'none', display: 'flex' }}>{iconoIzquierda}</span>}
        <input
          id={inputId}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{ width: '100%', height: '40px', padding: iconoIzquierda ? '0 12px 0 36px' : '0 12px', paddingRight: iconoDerecha ? '36px' : '12px', fontSize: 'var(--text-sm)', color: 'var(--color-neutral-900)', backgroundColor: 'var(--color-white)', border: `1px solid ${error ? 'var(--color-danger)' : focused ? 'var(--color-primary)' : 'var(--border-color-strong)'}`, borderRadius: 'var(--radius-md)', outline: 'none', transition: 'border-color var(--transition-fast)', boxShadow: focused && !error ? '0 0 0 3px var(--color-primary-muted)' : 'none', ...style }}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          {...rest}
        />
        {iconoDerecha && <span style={{ position: 'absolute', top: '50%', transform: 'translateY(-50%)', right: '10px', color: 'var(--color-neutral-500)', pointerEvents: 'none', display: 'flex' }}>{iconoDerecha}</span>}
      </div>
      {error && <span id={`${inputId}-error`} style={{ fontSize: 'var(--text-xs)', color: 'var(--color-danger)' }} role="alert">{error}</span>}
      {hint && !error && <span id={`${inputId}-hint`} style={{ fontSize: 'var(--text-xs)', color: 'var(--color-neutral-500)' }}>{hint}</span>}
    </div>
  );
}

export function Select({ label, error, hint, opciones, placeholder, id, style, ...rest }: SelectProps) {
  const [focused, setFocused] = useState(false);
  const selectId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
      {label && <label htmlFor={selectId} style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--color-neutral-700)' }}>{label}</label>}
      <select id={selectId} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={{ width: '100%', height: '40px', padding: '0 32px 0 12px', fontSize: 'var(--text-sm)', color: 'var(--color-neutral-900)', backgroundColor: 'var(--color-white)', border: `1px solid ${error ? 'var(--color-danger)' : focused ? 'var(--color-primary)' : 'var(--border-color-strong)'}`, borderRadius: 'var(--radius-md)', outline: 'none', appearance: 'none', transition: 'border-color var(--transition-fast)', boxShadow: focused && !error ? '0 0 0 3px var(--color-primary-muted)' : 'none', cursor: 'pointer', backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23888780' d='M6 8L1 3h10z'/%3E%3C/svg%3E\")", backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center', ...style }} aria-invalid={!!error} {...rest}>
        {placeholder && <option value="" disabled>{placeholder}</option>}
        {opciones.map(({ valor, etiqueta }) => <option key={valor} value={valor}>{etiqueta}</option>)}
      </select>
      {error && <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-danger)' }} role="alert">{error}</span>}
      {hint && !error && <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-neutral-500)' }}>{hint}</span>}
    </div>
  );
}

export function Textarea({ label, error, hint, id, style, ...rest }: TextareaProps) {
  const [focused, setFocused] = useState(false);
  const textareaId = id ?? (typeof label === 'string' ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
      {label && <label htmlFor={textareaId} style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--color-neutral-700)' }}>{label}</label>}
      <textarea id={textareaId} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={{ width: '100%', minHeight: '96px', padding: '10px 12px', fontSize: 'var(--text-sm)', color: 'var(--color-neutral-900)', backgroundColor: 'var(--color-white)', border: `1px solid ${error ? 'var(--color-danger)' : focused ? 'var(--color-primary)' : 'var(--border-color-strong)'}`, borderRadius: 'var(--radius-md)', outline: 'none', resize: 'vertical', transition: 'border-color var(--transition-fast)', boxShadow: focused && !error ? '0 0 0 3px var(--color-primary-muted)' : 'none', fontFamily: 'var(--font-sans)', lineHeight: 1.5, ...style }} aria-invalid={!!error} {...rest} />
      {error && <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-danger)' }} role="alert">{error}</span>}
      {hint && !error && <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-neutral-500)' }}>{hint}</span>}
    </div>
  );
}

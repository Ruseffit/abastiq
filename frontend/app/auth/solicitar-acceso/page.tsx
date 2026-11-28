'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { solicitarAcceso, extractErrorMessage } from '@/lib/auth';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import type { UserRole } from '@/types';

type FormState = {
  nombre: string;
  correo: string;
  area: string;
  rol: UserRole | '';
  mensaje: string;
};

type FormErrors = Partial<Record<keyof FormState, string>> & { general?: string };

const rolesOpciones: { valor: UserRole; etiqueta: string }[] = [
  { valor: 'farmaceutico', etiqueta: 'Farmacéutico' },
  { valor: 'medico',       etiqueta: 'Médico' },
  { valor: 'logistica',    etiqueta: 'Logística' },
  { valor: 'auditor',      etiqueta: 'Auditor' },
  { valor: 'administrador', etiqueta: 'Administrador' },
];

function validate(form: FormState): FormErrors {
  const errs: FormErrors = {};
  if (!form.nombre.trim()) errs.nombre = 'El nombre es obligatorio.';
  if (!form.correo) errs.correo = 'El correo es obligatorio.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.correo)) errs.correo = 'Correo inválido.';
  if (!form.area.trim()) errs.area = 'El área es obligatoria.';
  if (!form.rol) errs.rol = 'Selecciona un rol.';
  return errs;
}

export default function SolicitarAccesoPage() {
  const [form, setForm] = useState<FormState>({
    nombre: '',
    correo: '',
    area: '',
    rol: '',
    mensaje: '',
  });
  const [errores, setErrores] = useState<FormErrors>({});
  const [cargando, setCargando] = useState(false);
  const [enviado, setEnviado] = useState(false);

  function handleChange(campo: keyof FormState) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [campo]: e.target.value }));
      if (errores[campo]) setErrores((prev) => ({ ...prev, [campo]: undefined }));
    };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length > 0) { setErrores(errs); return; }
    setErrores({});
    setCargando(true);
    try {
      await solicitarAcceso({
        nombre: form.nombre,
        correo: form.correo,
        area: form.area,
        rol: form.rol as UserRole,
        mensaje: form.mensaje || undefined,
      });
      setEnviado(true);
    } catch (err) {
      setErrores({ general: extractErrorMessage(err) });
    } finally {
      setCargando(false);
    }
  }

  if (enviado) {
    return (
      <div
        style={{
          minHeight: '100vh',
          backgroundColor: 'var(--color-surface)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          fontFamily: 'var(--font-sans)',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '440px',
            backgroundColor: 'var(--color-white)',
            borderRadius: 'var(--radius-xl)',
            border: '0.5px solid var(--border-color-strong)',
            padding: '48px 36px',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-primary-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
            }}
            aria-hidden="true"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M5 12l5 5L19 7" stroke="var(--color-primary)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h2 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginBottom: '12px', letterSpacing: '-0.02em' }}>
            Solicitud enviada
          </h2>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-neutral-500)', lineHeight: 1.6, maxWidth: '320px', margin: '0 auto 28px' }}>
            Tu solicitud fue recibida. Un administrador la revisará y te notificará a <strong style={{ color: 'var(--color-neutral-700)' }}>{form.correo}</strong>.
          </p>
          <Link
            href="/auth/login"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '40px',
              padding: '0 20px',
              backgroundColor: 'var(--color-primary)',
              color: 'white',
              borderRadius: 'var(--radius-md)',
              fontWeight: 500,
              fontSize: 'var(--text-sm)',
              textDecoration: 'none',
            }}
          >
            Volver al login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--color-surface)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        fontFamily: 'var(--font-sans)',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '480px',
          backgroundColor: 'var(--color-white)',
          borderRadius: 'var(--radius-xl)',
          border: '0.5px solid var(--border-color-strong)',
          padding: '36px',
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: '28px' }}>
          <Link
            href="/auth/login"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: 'var(--text-xs)',
              color: 'var(--color-neutral-500)',
              textDecoration: 'none',
              marginBottom: '20px',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M9 11L5 7l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Volver al login
          </Link>
          <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: '6px' }}>
            Solicitar acceso
          </h1>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-neutral-500)' }}>
            Completa el formulario y un administrador revisará tu solicitud.
          </p>
        </div>

        {/* Error general */}
        {errores.general && (
          <div
            role="alert"
            style={{
              backgroundColor: 'var(--color-danger-bg)',
              border: '1px solid rgba(185,28,28,0.2)',
              borderRadius: 'var(--radius-md)',
              padding: '10px 14px',
              marginBottom: '20px',
              fontSize: 'var(--text-sm)',
              color: 'var(--color-danger)',
            }}
          >
            {errores.general}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input
            label="Nombre completo"
            type="text"
            placeholder="Dra. Ana García"
            value={form.nombre}
            onChange={handleChange('nombre')}
            error={errores.nombre}
            autoComplete="name"
          />

          <Input
            label="Correo institucional"
            type="email"
            placeholder="usuario@hospital.pe"
            value={form.correo}
            onChange={handleChange('correo')}
            error={errores.correo}
            autoComplete="email"
          />

          <Input
            label="Área o servicio"
            type="text"
            placeholder="Farmacia, Urgencias, Logística…"
            value={form.area}
            onChange={handleChange('area')}
            error={errores.area}
          />

          <Select
            label="Rol solicitado"
            value={form.rol}
            onChange={handleChange('rol')}
            error={errores.rol}
            placeholder="Selecciona un rol"
            opciones={rolesOpciones}
          />

          <Textarea
            label={
              <span>
                Mensaje <span style={{ color: 'var(--color-neutral-500)', fontWeight: 400 }}>(opcional)</span>
              </span> as unknown as string
            }
            placeholder="Describe brevemente por qué necesitas acceso y cuál será tu uso del sistema."
            value={form.mensaje}
            onChange={handleChange('mensaje')}
            style={{ minHeight: '88px' }}
          />

          {/* Nota */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
              backgroundColor: 'var(--color-surface)',
              borderRadius: 'var(--radius-md)',
              padding: '12px',
              border: '0.5px solid var(--border-color)',
            }}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 15 15"
              fill="none"
              aria-hidden="true"
              style={{ flexShrink: 0, marginTop: '1px', color: 'var(--color-neutral-500)' }}
            >
              <circle cx="7.5" cy="7.5" r="6.5" stroke="currentColor" strokeWidth="1.2"/>
              <path d="M7.5 4.5v.5M7.5 7v4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-neutral-500)', lineHeight: 1.5 }}>
              Un administrador revisará tu solicitud y recibirás una respuesta en tu correo institucional.
            </p>
          </div>

          <Button type="submit" variante="primary" tamaño="lg" fullWidth cargando={cargando} style={{ marginTop: '4px' }}>
            Enviar solicitud
          </Button>
        </form>
      </div>
    </div>
  );
}

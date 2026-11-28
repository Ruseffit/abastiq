'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  enviarCodigoRecuperacion,
  verificarOtp,
  establecerNuevaPassword,
  extractErrorMessage,
} from '@/lib/auth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

type Paso = 1 | 2 | 3;

export default function RecuperarPage() {
  const router = useRouter();
  const [paso, setPaso] = useState<Paso>(1);
  const [correo, setCorreo] = useState('');
  const [otp, setOtp] = useState<string[]>(Array(6).fill(''));
  const [nuevaPass, setNuevaPass] = useState('');
  const [confirmarPass, setConfirmarPass] = useState('');
  const [verNueva, setVerNueva] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  async function handlePaso1(e: React.FormEvent) {
    e.preventDefault();
    if (!correo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      setError('Ingresa un correo institucional válido.');
      return;
    }
    setError('');
    setCargando(true);
    try {
      await enviarCodigoRecuperacion({ correo });
      setPaso(2);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setCargando(false);
    }
  }

  function handleOtpChange(index: number, value: string) {
    if (!/^\d*$/.test(value)) return;
    const nuevo = [...otp];
    nuevo[index] = value.slice(-1);
    setOtp(nuevo);
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  }

  function handleOtpKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  }

  async function handlePaso2(e: React.FormEvent) {
    e.preventDefault();
    const codigo = otp.join('');
    if (codigo.length < 6) { setError('Ingresa el código de 6 dígitos.'); return; }
    setError('');
    setCargando(true);
    try {
      await verificarOtp({ correo, codigo });
      setPaso(3);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setCargando(false);
    }
  }

  async function handlePaso3(e: React.FormEvent) {
    e.preventDefault();
    if (!nuevaPass || nuevaPass.length < 8) { setError('La contraseña debe tener al menos 8 caracteres.'); return; }
    if (nuevaPass !== confirmarPass) { setError('Las contraseñas no coinciden.'); return; }
    setError('');
    setCargando(true);
    try {
      await establecerNuevaPassword({
        correo,
        codigo: otp.join(''),
        nuevaContrasena: nuevaPass,
        confirmarContrasena: confirmarPass,
      });
      router.push('/auth/login?reset=ok');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setCargando(false);
    }
  }

  const pasos: { n: Paso; label: string }[] = [
    { n: 1, label: 'Correo' },
    { n: 2, label: 'Código' },
    { n: 3, label: 'Nueva contraseña' },
  ];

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
            Recuperar contraseña
          </h1>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-neutral-500)' }}>
            {paso === 1 && 'Ingresa tu correo para recibir un código de verificación.'}
            {paso === 2 && `Enviamos un código de 6 dígitos a ${correo}`}
            {paso === 3 && 'Establece tu nueva contraseña segura.'}
          </p>
        </div>

        {/* Indicador de pasos */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0',
            marginBottom: '32px',
          }}
          role="list"
          aria-label="Progreso"
        >
          {pasos.map((p, i) => (
            <React.Fragment key={p.n}>
              <div
                role="listitem"
                aria-current={paso === p.n ? 'step' : undefined}
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 600,
                    flexShrink: 0,
                    backgroundColor: paso > p.n
                      ? 'var(--color-primary)'
                      : paso === p.n
                        ? 'var(--color-primary)'
                        : 'var(--color-neutral-100)',
                    color: paso >= p.n ? 'white' : 'var(--color-neutral-500)',
                    border: paso === p.n ? '2px solid var(--color-primary)' : '2px solid transparent',
                    transition: 'background-color var(--transition-normal)',
                  }}
                >
                  {paso > p.n ? (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                      <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  ) : p.n}
                </div>
                <span
                  style={{
                    fontSize: 'var(--text-xs)',
                    fontWeight: paso === p.n ? 600 : 400,
                    color: paso === p.n ? 'var(--color-primary)' : 'var(--color-neutral-500)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {p.label}
                </span>
              </div>
              {i < pasos.length - 1 && (
                <div
                  aria-hidden="true"
                  style={{
                    flex: 1,
                    height: '1px',
                    backgroundColor: paso > p.n ? 'var(--color-primary)' : 'var(--border-color-strong)',
                    margin: '0 8px',
                    transition: 'background-color var(--transition-normal)',
                  }}
                />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Error */}
        {error && (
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
            {error}
          </div>
        )}

        {/* PASO 1 */}
        {paso === 1 && (
          <form onSubmit={handlePaso1} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Input
              label="Correo institucional"
              type="email"
              placeholder="usuario@hospital.pe"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              autoComplete="email"
            />
            <Button type="submit" variante="primary" tamaño="lg" fullWidth cargando={cargando}>
              Enviar código
            </Button>
          </form>
        )}

        {/* PASO 2 */}
        {paso === 2 && (
          <form onSubmit={handlePaso2} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
              <p style={{ fontSize: 'var(--text-sm)', fontWeight: 500, marginBottom: '14px', color: 'var(--color-neutral-700)' }}>
                Código de verificación
              </p>
              <div
                style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}
                role="group"
                aria-label="Código de 6 dígitos"
              >
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => { otpRefs.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(i, e)}
                    aria-label={`Dígito ${i + 1}`}
                    style={{
                      width: '46px',
                      height: '52px',
                      textAlign: 'center',
                      fontSize: 'var(--text-xl)',
                      fontWeight: 600,
                      border: `1px solid ${digit ? 'var(--color-primary)' : 'var(--border-color-strong)'}`,
                      borderRadius: 'var(--radius-md)',
                      outline: 'none',
                      backgroundColor: digit ? 'var(--color-primary-light)' : 'var(--color-white)',
                      color: 'var(--color-neutral-900)',
                      transition: 'border-color var(--transition-fast), background-color var(--transition-fast)',
                      fontFamily: 'var(--font-sans)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  />
                ))}
              </div>
              <div style={{ textAlign: 'center', marginTop: '14px' }}>
                <button
                  type="button"
                  onClick={() => { setOtp(Array(6).fill('')); setError(''); }}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-primary)',
                    fontWeight: 500,
                    fontFamily: 'var(--font-sans)',
                  }}
                >
                  Reenviar código
                </button>
              </div>
            </div>
            <Button type="submit" variante="primary" tamaño="lg" fullWidth cargando={cargando}>
              Verificar código
            </Button>
          </form>
        )}

        {/* PASO 3 */}
        {paso === 3 && (
          <form onSubmit={handlePaso3} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Input
              label="Nueva contraseña"
              type={verNueva ? 'text' : 'password'}
              placeholder="Mínimo 8 caracteres"
              value={nuevaPass}
              onChange={(e) => setNuevaPass(e.target.value)}
              autoComplete="new-password"
              hint="Al menos 8 caracteres, con letras y números."
              iconoDerecha={
                <button
                  type="button"
                  onClick={() => setVerNueva((v) => !v)}
                  aria-label={verNueva ? 'Ocultar' : 'Ver'}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-neutral-500)', display: 'flex', padding: 0 }}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" stroke="currentColor" strokeWidth="1.3"/>
                    <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.3"/>
                  </svg>
                </button>
              }
            />

            <Input
              label="Confirmar contraseña"
              type="password"
              placeholder="Repite la nueva contraseña"
              value={confirmarPass}
              onChange={(e) => setConfirmarPass(e.target.value)}
              autoComplete="new-password"
              error={confirmarPass && nuevaPass !== confirmarPass ? 'Las contraseñas no coinciden.' : undefined}
            />

            <Button type="submit" variante="primary" tamaño="lg" fullWidth cargando={cargando}>
              Establecer nueva contraseña
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}

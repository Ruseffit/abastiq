'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { login, iniciarOAuthGoogle, iniciarOAuthOutlook, extractErrorMessage } from '@/lib/auth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

type FormErrors = {
  correo?: string;
  contrasena?: string;
  general?: string;
};

function validateForm(correo: string, contrasena: string): FormErrors {
  const errs: FormErrors = {};
  if (!correo) errs.correo = 'El correo es obligatorio.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) errs.correo = 'Ingresa un correo válido.';
  if (!contrasena) errs.contrasena = 'La contraseña es obligatoria.';
  return errs;
}

export default function LoginPage() {
  const router = useRouter();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [verContrasena, setVerContrasena] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [errores, setErrores] = useState<FormErrors>({});
  const bgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = bgRef.current;
    if (!el) return;
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      el.style.background = `radial-gradient(ellipse at ${x}% ${y}%, #0D6B4F 0%, #064035 30%, #021A14 65%, #000000 100%)`;
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validateForm(correo, contrasena);
    if (Object.keys(errs).length > 0) { setErrores(errs); return; }
    setErrores({});
    setCargando(true);
    try {
      await login({ correo, contrasena });
      router.push('/dashboard');
    } catch (err) {
      setErrores({ general: extractErrorMessage(err) });
    } finally {
      setCargando(false);
    }
  }

  return (
    <div
      ref={bgRef}
      style={{
        minHeight: '100vh',
        background: 'radial-gradient(ellipse at 30% 70%, #0D6B4F 0%, #064035 30%, #021A14 65%, #000000 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        fontFamily: 'var(--font-sans)',
        transition: 'background 0.15s ease',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          backgroundColor: 'rgba(255, 255, 255, 0.07)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRadius: '20px',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          padding: '40px 36px 36px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <AbastiqLogo />
          <h1 style={{
            fontSize: 'var(--text-2xl)',
            fontWeight: 700,
            letterSpacing: '-0.03em',
            color: '#ffffff',
            marginTop: '12px',
            marginBottom: '4px',
          }}>
            Abastiq
          </h1>
          <p style={{ fontSize: 'var(--text-sm)', color: 'rgba(255,255,255,0.6)' }}>
            Accede a tu cuenta institucional
          </p>
        </div>

        {/* Error general */}
        {errores.general && (
          <div role="alert" style={{
            backgroundColor: 'rgba(185,28,28,0.2)',
            border: '1px solid rgba(185,28,28,0.4)',
            borderRadius: 'var(--radius-md)',
            padding: '10px 14px',
            marginBottom: '20px',
            fontSize: 'var(--text-sm)',
            color: '#fca5a5',
          }}>
            {errores.general}
          </div>
        )}

        {/* Formulario */}
        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <GlassInput
            label="Correo institucional"
            type="email"
            placeholder="usuario@hospital.pe"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            error={errores.correo}
            icon={<MailIcon />}
          />
          <GlassInput
            label="Contraseña"
            type={verContrasena ? 'text' : 'password'}
            placeholder="••••••••"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            error={errores.contrasena}
            icon={<LockIcon />}
            rightElement={
              <button type="button" onClick={() => setVerContrasena(v => !v)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.5)', display: 'flex', padding: 0 }}>
                {verContrasena ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            }
          />

          <div style={{ textAlign: 'right', marginTop: '-4px' }}>
            <Link href="/auth/recuperar" style={{ fontSize: 'var(--text-xs)', color: '#5DCAA5', fontWeight: 500 }}>
              Olvidé mi contraseña
            </Link>
          </div>

          <button
            type="submit"
            disabled={cargando}
            style={{
              width: '100%',
              height: '44px',
              background: cargando ? 'rgba(13,107,79,0.5)' : 'linear-gradient(135deg, #0F6E56, #1D9E75)',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              color: '#ffffff',
              fontSize: 'var(--text-sm)',
              fontWeight: 600,
              cursor: cargando ? 'not-allowed' : 'pointer',
              marginTop: '4px',
              transition: 'opacity 0.15s ease',
              letterSpacing: '0.01em',
            }}
          >
            {cargando ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </button>
        </form>

        {/* Separador */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '24px 0' }}>
          <div style={{ flex: 1, height: '0.5px', backgroundColor: 'rgba(255,255,255,0.15)' }} />
          <span style={{ fontSize: 'var(--text-xs)', color: 'rgba(255,255,255,0.4)', whiteSpace: 'nowrap' }}>
            o continúa con
          </span>
          <div style={{ flex: 1, height: '0.5px', backgroundColor: 'rgba(255,255,255,0.15)' }} />
        </div>

        {/* OAuth */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <GlassOAuthButton onClick={iniciarOAuthGoogle} icono={<GoogleIcon />} label="Continuar con Google" />
          <GlassOAuthButton onClick={iniciarOAuthOutlook} icono={<MicrosoftIcon />} label="Continuar con Microsoft" />
        </div>

        {/* Pie */}
        <p style={{ textAlign: 'center', fontSize: 'var(--text-xs)', color: 'rgba(255,255,255,0.4)', marginTop: '28px' }}>
          ¿No tienes cuenta?{' '}
          <Link href="/auth/solicitar-acceso" style={{ color: '#5DCAA5', fontWeight: 500 }}>
            Solicitar acceso
          </Link>
        </p>
      </div>
    </div>
  );
}

function GlassInput({ label, type, placeholder, value, onChange, error, icon, rightElement }: {
  label: string; type: string; placeholder: string; value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string; icon?: React.ReactNode; rightElement?: React.ReactNode;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <label style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'rgba(255,255,255,0.7)' }}>{label}</label>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {icon && (
          <span style={{ position: 'absolute', left: '12px', color: 'rgba(255,255,255,0.4)', display: 'flex', pointerEvents: 'none' }}>
            {icon}
          </span>
        )}
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          style={{
            width: '100%',
            height: '42px',
            backgroundColor: 'rgba(255,255,255,0.08)',
            border: error ? '1px solid rgba(252,165,165,0.6)' : '1px solid rgba(255,255,255,0.12)',
            borderRadius: 'var(--radius-md)',
            color: '#ffffff',
            fontSize: 'var(--text-sm)',
            paddingLeft: icon ? '38px' : '14px',
            paddingRight: rightElement ? '38px' : '14px',
            outline: 'none',
            fontFamily: 'var(--font-sans)',
            transition: 'border-color 0.15s ease',
          }}
          onFocus={e => { e.target.style.borderColor = 'rgba(93,202,165,0.6)'; }}
          onBlur={e => { e.target.style.borderColor = error ? 'rgba(252,165,165,0.6)' : 'rgba(255,255,255,0.12)'; }}
        />
        {rightElement && (
          <span style={{ position: 'absolute', right: '12px', display: 'flex', alignItems: 'center' }}>
            {rightElement}
          </span>
        )}
      </div>
      {error && <span style={{ fontSize: 'var(--text-xs)', color: '#fca5a5' }}>{error}</span>}
    </div>
  );
}

function GlassOAuthButton({ onClick, icono, label }: { onClick: () => void; icono: React.ReactNode; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
        width: '100%', height: '40px',
        backgroundColor: 'rgba(255,255,255,0.08)',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: 'var(--radius-md)',
        fontSize: 'var(--text-sm)', fontWeight: 500,
        color: 'rgba(255,255,255,0.85)',
        cursor: 'pointer',
        transition: 'background-color 0.15s ease',
        fontFamily: 'var(--font-sans)',
      }}
      onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.14)'; }}
      onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.08)'; }}
    >
      {icono}{label}
    </button>
  );
}

function AbastiqLogo() {
  return (
    <svg width="48" height="48" viewBox="0 0 44 44" fill="none" aria-hidden="true" style={{ display: 'block', margin: '0 auto' }}>
      <rect width="44" height="44" rx="12" fill="rgba(255,255,255,0.12)" />
      <rect width="44" height="44" rx="12" stroke="rgba(255,255,255,0.2)" strokeWidth="1" fill="none" />
      <path d="M11 33L22 14l11 19H11z" stroke="white" strokeWidth="2.2" strokeLinejoin="round" fill="none" />
      <path d="M15.5 26.5h13" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1.5" y="3" width="13" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M1.5 5.5l6.5 4 6.5-4" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="3" y="7" width="10" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M5 7V5.5a3 3 0 0 1 6 0V7" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2 2l12 12M6.5 6.6A2 2 0 0 0 9.4 9.5M4 4.6C2.4 5.7 1 8 1 8s2.5 5 7 5c1.4 0 2.6-.4 3.6-1M7 3.1C7.3 3 7.6 3 8 3c4.5 0 7 5 7 5s-.6 1.2-1.6 2.3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
      <path d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332z" fill="#FBBC05"/>
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.962L3.964 7.294C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
    </svg>
  );
}

function MicrosoftIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <rect x="1" y="1" width="7.5" height="7.5" fill="#F25022"/>
      <rect x="9.5" y="1" width="7.5" height="7.5" fill="#7FBA00"/>
      <rect x="1" y="9.5" width="7.5" height="7.5" fill="#00A4EF"/>
      <rect x="9.5" y="9.5" width="7.5" height="7.5" fill="#FFB900"/>
    </svg>
  );
}

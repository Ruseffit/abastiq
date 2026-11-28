'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { logout } from '@/lib/auth';
import type { User } from '@/types';

const rolLabel: Record<string, string> = {
  farmaceutico: 'Farmacéutico',
  medico:       'Médico',
  administrador: 'Administrador',
  logistica:    'Logística',
  auditor:      'Auditor',
};

interface TopbarProps {
  usuario: User;
  onToggleSidebar?: () => void;
}

export function Topbar({ usuario, onToggleSidebar }: TopbarProps) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [cargandoLogout, setCargandoLogout] = useState(false);

  const [fotoUrl, setFotoUrl] = useState<string>('');
  useEffect(() => { const sync = () => { try { const u = JSON.parse(sessionStorage.getItem('user') || '{}'); setFotoUrl(u.fotoPerfil || localStorage.getItem('abastiq_foto_' + (u.correo || usuario.correo)) || ''); } catch {} }; sync(); window.addEventListener('abastiq-profile-updated', sync); return () => window.removeEventListener('abastiq-profile-updated', sync); }, [usuario.correo]);
  const inicial = usuario.nombre.charAt(0).toUpperCase();

  async function handleLogout() {
    setCargandoLogout(true);
    try {
      await logout();
      window.location.href = '/auth/login';
    } catch {
      setCargandoLogout(false);
    }
  }

  return (
    <header
      style={{
        height: 'var(--topbar-height)',
        backgroundColor: 'var(--color-white)',
        borderBottom: '0.5px solid var(--border-color-strong)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px 0 24px',
        position: 'sticky',
        top: 0,
        zIndex: 30,
        gap: '16px',
      }}
    >
      {/* Botón hamburguesa (mobile) */}
      <button
        onClick={onToggleSidebar}
        aria-label="Abrir menú lateral"
        style={{
          display: 'none',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--color-neutral-700)',
          padding: '6px',
          borderRadius: 'var(--radius-sm)',
        }}
        className="topbar-hamburger"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M2.5 5h15M2.5 10h15M2.5 15h15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      </button>

      {/* Espacio flexible */}
      <div style={{ flex: 1 }} />

      {/* Usuario */}
      <div style={{ position: 'relative' }}>
        <button
          onClick={() => setMenuAbierto((v) => !v)}
          aria-expanded={menuAbierto}
          aria-haspopup="true"
          aria-label="Menú de usuario"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '6px 10px 6px 6px',
            borderRadius: 'var(--radius-md)',
            transition: 'background-color var(--transition-fast)',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--color-neutral-100)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
        >
          {/* Avatar */}
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-primary)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 'var(--text-sm)',
              fontWeight: 600,
              flexShrink: 0,
              letterSpacing: '0.02em',
            }}
            aria-hidden="true"
          >
            {fotoUrl ? <img src={fotoUrl} alt={usuario.nombre} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : inicial}
          </div>

          {/* Info */}
          <div style={{ textAlign: 'left' }}>
            <p style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--color-neutral-900)', lineHeight: 1.2 }}>
              {`${usuario.nombre} ${usuario.apellido}`}
            </p>
            <p style={{ fontSize: '11px', color: 'var(--color-neutral-500)', lineHeight: 1.2 }}>
              {rolLabel[usuario.rol] ?? usuario.rol}
            </p>
          </div>

          {/* Chevron */}
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
            style={{
              color: 'var(--color-neutral-500)',
              transform: menuAbierto ? 'rotate(180deg)' : 'none',
              transition: 'transform var(--transition-fast)',
            }}
          >
            <path d="M3.5 5.25L7 8.75l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>

        {/* Dropdown */}
        {menuAbierto && (
          <>
            <div
              onClick={() => setMenuAbierto(false)}
              style={{ position: 'fixed', inset: 0, zIndex: 10 }}
              aria-hidden="true"
            />
            <div
              role="menu"
              style={{
                position: 'absolute',
                top: 'calc(100% + 6px)',
                right: 0,
                backgroundColor: 'var(--color-white)',
                border: '0.5px solid var(--border-color-strong)',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-dropdown)',
                minWidth: '200px',
                zIndex: 20,
                overflow: 'hidden',
                animation: 'fadeInDropdown 140ms ease',
              }}
            >
              <style>{`
                @keyframes fadeInDropdown {
                  from { opacity: 0; transform: translateY(-6px); }
                  to   { opacity: 1; transform: translateY(0); }
                }
              `}</style>

              <div style={{ padding: '12px 14px', borderBottom: '0.5px solid var(--border-color)' }}>
                <p style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--color-neutral-900)' }}>
                  {`${usuario.nombre} ${usuario.apellido}`}
                </p>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-neutral-500)', marginTop: '2px' }}>
                  {usuario.correo}
                </p>
              </div>

              <div style={{ padding: '6px' }}>
                <MenuLink href="/dashboard/perfil" onClick={() => setMenuAbierto(false)}>
                  Mi perfil
                </MenuLink>
                <MenuLink href="/dashboard/configuracion" onClick={() => setMenuAbierto(false)}>
                  Configuración
                </MenuLink>
              </div>

              <div style={{ padding: '6px', borderTop: '0.5px solid var(--border-color)' }}>
                <button
                  onClick={handleLogout}
                  disabled={cargandoLogout}
                  role="menuitem"
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 10px',
                    background: 'none',
                    border: 'none',
                    cursor: cargandoLogout ? 'not-allowed' : 'pointer',
                    color: 'var(--color-danger)',
                    fontSize: 'var(--text-sm)',
                    borderRadius: '6px',
                    textAlign: 'left',
                    opacity: cargandoLogout ? 0.6 : 1,
                    transition: 'background-color var(--transition-fast)',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--color-danger-bg)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                >
                  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
                    <path d="M6 1.5H2.25A1.25 1.25 0 0 0 1 2.75v9.5A1.25 1.25 0 0 0 2.25 13.5H6M10 10.5l3.5-3L10 4M13.5 7.5H5.75" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  {cargandoLogout ? 'Cerrando…' : 'Cerrar sesión'}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </header>
  );
}

function MenuLink({
  href,
  onClick,
  children,
}: {
  href: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '8px 10px',
        fontSize: 'var(--text-sm)',
        color: 'var(--color-neutral-700)',
        borderRadius: '6px',
        textDecoration: 'none',
        transition: 'background-color var(--transition-fast)',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--color-neutral-100)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
    >
      {children}
    </Link>
  );
}

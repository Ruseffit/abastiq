'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { UserRole, NavItem } from '@/types';

// ── Navegación por rol ─────────────────────────────────────────────────────────
const navItemsPorRol: Record<UserRole, NavItem[]> = {
  farmaceutico: [
    { label: 'Dashboard',   href: '/dashboard/farmaceutico',    icon: 'grid' },
    { label: 'Inventario',  href: '/dashboard/inventario',      icon: 'archive' },
    { label: 'Pedidos',     href: '/dashboard/pedidos',         icon: 'package' },
    { label: 'Solicitudes', href: '/dashboard/solicitudes',     icon: 'clipboard' },
    { label: 'Alertas',     href: '/dashboard/alertas',         icon: 'bell' },
    { label: 'Predicción',  href: '/dashboard/prediccion',      icon: 'chart' },
    { label: 'Reportes',    href: '/dashboard/reportes',        icon: 'bar-chart' },
    { label: 'Perfil',      href: '/dashboard/perfil',          icon: 'user' },
  ],
  medico: [
    { label: 'Dashboard',   href: '/dashboard/medico',          icon: 'grid' },
    { label: 'Solicitudes', href: '/dashboard/solicitudes',     icon: 'clipboard' },
    { label: 'Perfil',      href: '/dashboard/perfil',          icon: 'user' },
  ],
  administrador: [
    { label: 'Dashboard',       href: '/dashboard/admin',               icon: 'grid' },
    { label: 'Usuarios',        href: '/dashboard/admin/usuarios',      icon: 'users' },
    { label: 'Inventario',      href: '/dashboard/inventario',          icon: 'archive' },
    { label: 'Pedidos',     href: '/dashboard/pedidos',         icon: 'package' },
    { label: 'Solicitudes',     href: '/dashboard/solicitudes',         icon: 'clipboard' },
    { label: 'Alertas',         href: '/dashboard/alertas',             icon: 'bell' },
    { label: 'Predicción',      href: '/dashboard/prediccion',          icon: 'chart' },
    { label: 'Reportes',        href: '/dashboard/reportes',            icon: 'bar-chart' },
    { label: 'Auditoría',       href: '/dashboard/admin/auditoria',     icon: 'shield' },
    { label: 'Configuración',   href: '/dashboard/admin/configuracion', icon: 'settings' },
    { label: 'Catálogo',        href: '/dashboard/admin/catalogo',      icon: 'archive' },
    { label: 'Perfil',          href: '/dashboard/perfil',              icon: 'user' },
  ],
  logistica: [
    { label: 'Dashboard',   href: '/dashboard',                 icon: 'grid' },
    { label: 'Pedidos',     href: '/dashboard/pedidos',         icon: 'package' },
    { label: 'Solicitudes', href: '/dashboard/solicitudes',     icon: 'clipboard' },
    { label: 'Inventario',  href: '/dashboard/inventario',      icon: 'archive' },
    { label: 'Reportes',    href: '/dashboard/reportes',        icon: 'bar-chart' },
    { label: 'Perfil',      href: '/dashboard/perfil',          icon: 'user' },
  ],
  auditor: [
    { label: 'Dashboard',   href: '/dashboard',                 icon: 'grid' },
    { label: 'Reportes',    href: '/dashboard/reportes',        icon: 'bar-chart' },
    { label: 'Perfil',      href: '/dashboard/perfil',          icon: 'user' },
  ],
    proveedor: [
    { label: 'Pedidos',       href: '/dashboard/pedidos',            icon: 'package' },
    { label: 'Mis Productos', href: '/dashboard/proveedor/catalogo', icon: 'archive' },
    { label: 'Perfil',        href: '/dashboard/perfil',             icon: 'user' },
  ],
};

// ── Iconos SVG ─────────────────────────────────────────────────────────────────
function NavIcon({ name }: { name: string }) {
  const icons: Record<string, React.ReactNode> = {
    grid: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <rect x="1.5" y="1.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="10.5" y="1.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="1.5" y="10.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="10.5" y="10.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
    ),
    package: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path d="M15 5.25L9 2.25 3 5.25v7.5l6 3 6-3V5.25z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
        <path d="M9 2.25v13.5M3 5.25l6 3 6-3" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      </svg>
    ),
    clipboard: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <rect x="3" y="3" width="12" height="13.5" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M6.75 1.5h4.5v3H6.75V1.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
        <path d="M6 8.25h6M6 11.25h4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    'bar-chart': (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path d="M3 15V9M9 15V5.25M15 15V1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M1.5 15h15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    settings: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <circle cx="9" cy="9" r="2.25" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M9 1.5v1.5M9 15v1.5M1.5 9H3M15 9h1.5M3.697 3.697l1.06 1.06M13.243 13.243l1.06 1.06M3.697 14.303l1.06-1.06M13.243 4.757l1.06-1.06" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    users: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <circle cx="7" cy="6" r="3" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M1 15c0-3.314 2.686-6 6-6s6 2.686 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M12 3.5a3 3 0 1 1 0 5M17 15c0-3-2-5.5-5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    archive: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <rect x="1.5" y="1.5" width="15" height="4.5" rx="1" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M3 6v9a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 15 15V6" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M7.5 10.5h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    bell: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path d="M9 1.5a5.25 5.25 0 0 0-5.25 5.25v3.75L2.25 12h13.5l-1.5-1.5V6.75A5.25 5.25 0 0 0 9 1.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
        <path d="M7.5 15a1.5 1.5 0 0 0 3 0" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
    ),
    chart: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path d="M2.25 15.75L6.75 9l3.75 3.75L14.25 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 6h2.25v2.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    shield: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path d="M9 1.5L2.25 4.5v5.25c0 4.125 2.925 7.5 6.75 8.25 3.825-.75 6.75-4.125 6.75-8.25V4.5L9 1.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
        <path d="M6.375 9l1.875 1.875L11.625 7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    user: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <circle cx="9" cy="6.75" r="3" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M2.25 15.75c0-3.728 3.023-6.75 6.75-6.75s6.75 3.022 6.75 6.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
  };

  return <span style={{ display: 'flex', flexShrink: 0 }}>{icons[name] ?? null}</span>;
}

// ── Componente Sidebar ─────────────────────────────────────────────────────────
interface SidebarProps {
  rol: UserRole;
  mobileAbierto?: boolean;
  onCerrar?: () => void;
}

export function Sidebar({ rol, mobileAbierto = false, onCerrar }: SidebarProps) {
  const pathname = usePathname();
  const items = navItemsPorRol[rol] ?? navItemsPorRol.farmaceutico;

  return (
    <>
      {/* Overlay mobile */}
      {mobileAbierto && (
        <div
          onClick={onCerrar}
          aria-hidden="true"
          style={{
            position:        'fixed',
            inset:           0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex:          40,
          }}
        />
      )}

      <nav
        aria-label="Navegación principal"
        style={{
          width:           'var(--sidebar-width)',
          minHeight:       '100vh',
          backgroundColor: 'var(--sidebar-bg)',
          display:         'flex',
          flexDirection:   'column',
          flexShrink:      0,
          position:        'sticky',
          top:             0,
          overflowY:       'auto',
          zIndex:          mobileAbierto ? 50 : 'auto',
        }}
      >
        {/* Logo */}
        <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <AbastiqLogoMini />
            <span style={{ color: 'white', fontWeight: 700, fontSize: 'var(--text-lg)', letterSpacing: '-0.02em' }}>
              Abastiq
            </span>
          </Link>
        </div>

        {/* Navegación */}
        <div style={{ flex: 1, padding: '12px 10px', overflowY: 'auto' }}>
          <ul role="list" style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {items.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(`${item.href}`));
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    style={{
                      display:         'flex',
                      alignItems:      'center',
                      gap:             '10px',
                      padding:         '9px 12px',
                      borderRadius:    'var(--radius-md)',
                      textDecoration:  'none',
                      fontSize:        'var(--text-sm)',
                      fontWeight:      isActive ? 600 : 400,
                      color:           isActive ? 'white' : 'rgba(255,255,255,0.72)',
                      backgroundColor: isActive ? 'var(--sidebar-active)' : 'transparent',
                      transition:      'background-color var(--transition-fast), color var(--transition-fast)',
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.08)';
                        e.currentTarget.style.color = 'white';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.color = 'rgba(255,255,255,0.72)';
                      }
                    }}
                    onClick={onCerrar}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <NavIcon name={item.icon} />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Footer */}
        <div style={{ padding: '12px 10px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)', textAlign: 'center' }}>
            © 2025 Abastiq
          </p>
        </div>
      </nav>
    </>
  );
}

function AbastiqLogoMini() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect width="28" height="28" rx="7" fill="rgba(255,255,255,0.15)" />
      <path d="M7 20L14 8l7 12H7z" stroke="white" strokeWidth="1.8" strokeLinejoin="round" fill="none" />
      <path d="M10 16h8" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

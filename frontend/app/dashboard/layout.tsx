'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { getCurrentUser } from '@/lib/auth';
import type { User, UserRole } from '@/types';

function normalizarUsuario(raw: any): User {
  const rolRaw = String(raw?.rol || 'farmaceutico').toLowerCase();
  const rolMap: Record<string, UserRole> = {
    admin: 'administrador',
    administrador: 'administrador',
    farmaceutico: 'farmaceutico',
    medico: 'medico',
    proveedor: 'proveedor',
    logistica: 'logistica',
    auditor: 'auditor',
  };
  const partes = String(raw?.nombre || 'Usuario Abastiq').trim().split(/\s+/);
  return {
    id: String(raw?.id || 'usr-001'),
    nombre: partes[0] || 'Usuario',
    apellido: raw?.apellido || partes.slice(1).join(' ') || '',
    correo: raw?.correo || '',
    rol: rolMap[rolRaw] || 'farmaceutico',
    area: raw?.area || (rolRaw === 'medico' ? 'Consulta Externa' : rolRaw === 'proveedor' ? 'Proveedor Externo' : 'Farmacia Central'),
    activo: true,
  };
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [sidebarAbierto, setSidebarAbierto] = useState(false);
  const [usuario, setUsuario] = useState<User | null>(null);

  useEffect(() => {
    const cached = sessionStorage.getItem('abastiq_user');
    if (cached) {
      try { setUsuario(normalizarUsuario(JSON.parse(cached))); } catch {}
    }
    getCurrentUser()
      .then((u) => {
        const norm = normalizarUsuario(u);
        setUsuario(norm);
        sessionStorage.setItem('abastiq_user', JSON.stringify(u));
      })
      .catch(() => {
        if (!cached) router.push('/auth/login');
      });
  }, [router]);

  if (!usuario) return null;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--color-surface-alt)' }}>
      <Sidebar rol={usuario.rol} mobileAbierto={sidebarAbierto} onCerrar={() => setSidebarAbierto(false)} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
        <Topbar usuario={usuario} onToggleSidebar={() => setSidebarAbierto((prev) => !prev)} />
        <main id="main-content" tabIndex={-1} style={{ flex: 1, padding: '32px', overflowY: 'auto' }}>
          {children}
        </main>
      </div>
    </div>
  );
}
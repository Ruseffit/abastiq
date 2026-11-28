// types/admin.ts — Tipos compartidos para el módulo de administración

export type Rol = 'Admin' | 'Farmacéutico' | 'Médico' | 'Proveedor';

export const ROL_COLORS: Record<Rol, { bg: string; text: string; hex: string }> = {
  Admin:        { bg: 'bg-purple-50',  text: 'text-purple-700', hex: '#7C3AED' },
  Farmacéutico: { bg: 'bg-blue-50',   text: 'text-blue-700',   hex: '#1D4ED8' },
  Médico:       { bg: 'bg-green-50',  text: 'text-green-700',  hex: '#0F6E56' },
  Proveedor:    { bg: 'bg-amber-50',  text: 'text-amber-700',  hex: '#B45309' },
};

export interface Usuario {
  id: string;
  nombre: string;
  correo: string;
  rol: Rol;
  area: string;
  estado: 'activo' | 'inactivo';
  fotoPerfil?: string;
  ultimoAcceso?: string;
  fechaCreacion: string;
}

export interface SolicitudAcceso {
  id: string;
  nombre: string;
  correo: string;
  area: string;
  rolSolicitado: Rol;
  fecha: string;
  mensaje?: string;
}

export interface AuditoriaLog {
  id: string;
  timestamp: string;
  usuario: string;
  accion: string;
  modulo: string;
  ip: string;
  resultado: 'exitoso' | 'error';
}

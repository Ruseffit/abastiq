// Abastiq — tipos globales

export type UserRole =
  | 'farmaceutico'
  | 'medico'
  | 'administrador'
  | 'logistica'
  | 'auditor'
  | 'proveedor';

export interface User {
  id: string;
  nombre: string;
  apellido: string;
  correo: string;
  rol: UserRole;
  area: string;
  avatar?: string;
  activo: boolean;
}

export interface AuthTokenPayload {
  sub: string;
  email: string;
  rol: UserRole;
  iat: number;
  exp: number;
}

export interface ApiResponse<T> {
  data: T;
  mensaje?: string;
  exito: boolean;
}

export interface ApiError {
  error: string;
  codigo: string;
  detalles?: Record<string, string[]>;
}

export interface LoginCredentials {
  correo: string;
  contrasena: string;
}

export interface LoginResponse {
  usuario: User;
  accessToken: string;
}

export interface RecuperarPasswordPayload {
  correo: string;
}

export interface VerificarOtpPayload {
  correo: string;
  codigo: string;
}

export interface NuevaPasswordPayload {
  correo: string;
  codigo: string;
  nuevaContrasena: string;
  confirmarContrasena: string;
}

export interface SolicitudAccesoPayload {
  nombre: string;
  correo: string;
  area: string;
  rol: UserRole;
  mensaje?: string;
}

export type NavItem = {
  label: string;
  href: string;
  icon: string;
  roles?: UserRole[];
};

export interface ToastMessage {
  id: string;
  tipo: 'success' | 'error' | 'warning' | 'info';
  titulo: string;
  descripcion?: string;
}

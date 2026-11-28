import api, { endpoints, extractErrorMessage } from './api';
import type {
  LoginCredentials,
  LoginResponse,
  RecuperarPasswordPayload,
  VerificarOtpPayload,
  NuevaPasswordPayload,
  SolicitudAccesoPayload,
  User,
  ApiResponse,
} from '@/types';

// ── Login ────────────────────────────────────────────────────────────────────

export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  const { data } = await api.post<ApiResponse<LoginResponse>>(
    endpoints.auth.login,
    credentials
  );

  // Access token en memoria (el refresh token va como httpOnly cookie)
  if (typeof window !== 'undefined') {
    sessionStorage.setItem('abastiq_at', data.data.accessToken);
    document.cookie = `accessToken=${data.data.accessToken}; path=/; max-age=86400; SameSite=Strict`;
    const userObj = data.data.user ?? data.data.usuario; if (userObj) sessionStorage.setItem('abastiq_user', JSON.stringify(userObj));
  }

  return data.data;
}

// ── Logout ───────────────────────────────────────────────────────────────────

export async function logout(): Promise<void> {
  try {
    await api.post(endpoints.auth.logout);
  } finally {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('abastiq_at');
      sessionStorage.removeItem('abastiq_user');
      document.cookie = 'accessToken=; path=/; max-age=0';
    }
  }
}

// ── Usuario actual ───────────────────────────────────────────────────────────

export async function getCurrentUser(): Promise<User> {
  const { data } = await api.get<ApiResponse<User>>(endpoints.auth.me);
  return data.data;
}

// ── Recuperar contraseña ─────────────────────────────────────────────────────

export async function enviarCodigoRecuperacion(
  payload: RecuperarPasswordPayload
): Promise<void> {
  await api.post(endpoints.auth.recuperar, payload);
}

export async function verificarOtp(payload: VerificarOtpPayload): Promise<void> {
  await api.post(endpoints.auth.verificarOtp, payload);
}

export async function establecerNuevaPassword(
  payload: NuevaPasswordPayload
): Promise<void> {
  if (payload.nuevaContrasena !== payload.confirmarContrasena) {
    throw new Error('Las contraseñas no coinciden.');
  }
  await api.post(endpoints.auth.nuevaPassword, payload);
}

// ── Solicitar acceso ─────────────────────────────────────────────────────────

export async function solicitarAcceso(
  payload: SolicitudAccesoPayload
): Promise<void> {
  await api.post(endpoints.auth.solicitarAcceso, payload);
}

// ── OAuth ────────────────────────────────────────────────────────────────────

export function iniciarOAuthGoogle(): void {
  const url = `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080/api'}${endpoints.auth.loginGoogle}`;
  window.location.href = url;
}

export function iniciarOAuthOutlook(): void {
  const url = `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080/api'}${endpoints.auth.loginOutlook}`;
  window.location.href = url;
}

// ── Estado de sesión (cliente) ───────────────────────────────────────────────

export function tieneTokenEnMemoria(): boolean {
  if (typeof window === 'undefined') return false;
  return !!sessionStorage.getItem('abastiq_at');
}

export { extractErrorMessage };
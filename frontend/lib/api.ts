import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import type { ApiError } from '@/types';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080/api';

const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // envía httpOnly cookies automáticamente
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request interceptor — adjunta token si está disponible en memoria
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // El token vive en httpOnly cookie — el browser lo adjunta solo.
    // Si usamos un token en memoria (refresh token flow), va aquí:
    const memToken = typeof window !== 'undefined'
      ? sessionStorage.getItem('abastiq_at')
      : null;

    if (memToken && config.headers) {
      config.headers.Authorization = `Bearer ${memToken}`;
    }

    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// Response interceptor — manejo global de errores y refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiError>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Intentar renovar el access token usando refresh token (httpOnly cookie)
        await api.post('/auth/refresh');
        return api(originalRequest);
      } catch {
        // Refresh falló — redirigir a login
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem('abastiq_at');
          window.location.href = '/auth/login';
        }
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

export default api;

// Helpers de endpoint tipados
export const endpoints = {
  auth: {
    login:              '/auth/login',
    logout:             '/auth/logout',
    refresh:            '/auth/refresh',
    recuperar:          '/auth/recuperar-password',
    verificarOtp:       '/auth/verificar-otp',
    nuevaPassword:      '/auth/nueva-password',
    solicitarAcceso:    '/auth/solicitar-acceso',
    loginGoogle:        '/auth/oauth/google',
    loginOutlook:       '/auth/oauth/outlook',
    me:                 '/auth/me',
  },
} as const;

// Extractor de mensaje de error legible
export function extractErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiError | undefined;
    return data?.error ?? 'Ocurrió un error inesperado. Intenta nuevamente.';
  }
  if (error instanceof Error) return error.message;
  return 'Error desconocido.';
}

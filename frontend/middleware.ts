import { type NextRequest, NextResponse } from 'next/server';

const PUBLIC_ROUTES = [
  '/auth/login',
  '/auth/registro',
  '/auth/recuperar-password',
  '/auth/verificar-otp',
  '/auth/nueva-password',
  '/auth/solicitar-acceso',
];

function parseJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const base64 = token.split('.')[1];
    const json = atob(base64.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function isTokenExpired(payload: Record<string, unknown>): boolean {
  if (typeof payload.exp !== 'number') return true;
  return Date.now() / 1000 > payload.exp;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPublic = PUBLIC_ROUTES.some(route => pathname.startsWith(route));
  if (isPublic) return NextResponse.next();

  if (!pathname.startsWith('/dashboard')) return NextResponse.next();

  const token =
    request.cookies.get('accessToken')?.value ||
    request.headers.get('authorization')?.replace('Bearer ', '');

  if (!token) {
    const loginUrl = new URL('/auth/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  const payload = parseJwtPayload(token);

  if (!payload || isTokenExpired(payload)) {
    const response = NextResponse.redirect(new URL('/auth/login', request.url));
    response.cookies.delete('accessToken');
    return response;
  }

  const rol = payload.rol as string | undefined;

  if (pathname.startsWith('/dashboard/admin') && rol !== 'admin') {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }

  if (pathname.startsWith('/dashboard/proveedor') && rol !== 'proveedor') {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }

  if (pathname.startsWith('/dashboard/farmaceutico') && rol !== 'farmaceutico') {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/).*)'],
};

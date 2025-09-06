import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getSession, getAdminSession } from '@/lib/auth';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public routes that don't require authentication
  const publicRoutes = ['/login', '/admin-login'];
  
  // Admin routes that require admin authentication
  const adminRoutes = ['/admin'];
  
  // Protected routes that require user authentication
  const protectedRoutes = ['/inicio', '/companies', '/employees', '/deductions', '/payroll', '/reports'];

  // Allow access to public routes
  if (publicRoutes.includes(pathname)) {
    return NextResponse.next();
  }

  // Check admin routes
  if (adminRoutes.some(route => pathname.startsWith(route))) {
    const adminSession = await getAdminSession();
    
    if (!adminSession || adminSession.type !== 'admin') {
      return NextResponse.redirect(new URL('/admin-login', request.url));
    }
    
    return NextResponse.next();
  }

  // Check protected routes
  if (protectedRoutes.some(route => pathname.startsWith(route)) || pathname === '/') {
    const session = await getSession();
    
    if (!session || session.type !== 'user') {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!api|_next/static|_next/image|favicon.ico|public).*)',
  ],
};

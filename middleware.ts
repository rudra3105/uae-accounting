// middleware.ts
// Next.js middleware for authentication and authorization

import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Check if user is authenticated
    if (!token) {
      return NextResponse.redirect(new URL('/login', req.url));
    }

    // Role-based access control
    const userRole = token.role?.name;

    // Admin routes - only admins can access
    if (path.startsWith('/settings') && userRole !== 'Admin') {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }

    // Accounting routes - only admins and accountants
    if (
      path.startsWith('/accounts') &&
      !['Admin', 'Accountant'].includes(userRole)
    ) {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }

    // Reports - accessible to all except Cashier
    if (path.startsWith('/reports') && userRole === 'Cashier') {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

// Specify which routes to protect
export const config = {
  matcher: [
    '/dashboard/:path*',
    '/pos/:path*',
    '/sales/:path*',
    '/purchases/:path*',
    '/inventory/:path*',
    '/contacts/:path*',
    '/accounts/:path*',
    '/reports/:path*',
    '/settings/:path*',
  ],
};

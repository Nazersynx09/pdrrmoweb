
import { NextResponse, type NextRequest } from 'next/server';

const isProduction = process.env.NODE_ENV === 'production';

// Read the authorized public IP addresses from Vercel.
const allowedAdminIps = new Set(
  (process.env.ADMIN_ALLOWED_IPS ?? '')
    .split(',')
    .map((ip) => normalizeIp(ip))
    .filter(Boolean)
);

// Normalize IP addresses for consistent comparison.
function normalizeIp(ip: string): string {
  let normalized = ip.trim().toLowerCase();

  // Normalize IPv4-mapped IPv6 addresses.
  if (normalized.startsWith('::ffff:')) {
    normalized = normalized.substring(7);
  }

  return normalized;
}

function getClientIp(request: NextRequest): string | null {
  // Vercel provides the connecting client's IP through x-real-ip.
  // Do not trust arbitrary client-supplied forwarding headers.
  const ip = request.headers.get('x-real-ip')?.trim();

  if (!ip || ip.includes(',')) {
    return null;
  }

  return normalizeIp(ip);
}

export function proxy(request: NextRequest) {
  // Allow unrestricted local development.
  if (!isProduction) {
    return NextResponse.next();
  }

  const pathname = request.nextUrl.pathname;

  // Apply IP restrictions to all CMS-related routes.
  const isCmsRoute =
    pathname === '/login' ||
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/api/admin' ||
    pathname.startsWith('/api/admin/');

  if (!isCmsRoute) {
    return NextResponse.next();
  }

  const clientIp = getClientIp(request);

  // Fail closed if the IP is missing, the allowlist is empty,
  // or the connecting IP is not authorized.
  if (!clientIp || allowedAdminIps.size === 0 ||
      !allowedAdminIps.has(clientIp)) {

    // Return 404 to avoid revealing the CMS endpoint.
    return new NextResponse('Not Found', {
      status: 404,
      headers: {
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/login',
    '/admin',
    '/admin/:path*',
    '/api/admin',
    '/api/admin/:path*',
  ],
};

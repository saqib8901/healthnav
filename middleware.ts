import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Get the origin from the request
  const origin = request.headers.get('origin');

  // List of allowed origins (add your Lovable.dev preview/production URLs here)
  const allowedOrigins = [
    'http://localhost:5173', // Lovable local dev
    'http://localhost:3001', // Alternative local dev
    'http://localhost:4173', // Vite preview
    // Add your Lovable preview URLs here:
    // 'https://your-project.lovableproject.com',
    // 'https://healthnav.lovableproject.com',
    // 'https://your-custom-domain.com',
  ];

  // In production, allow all origins if no specific origins match
  // This is safe because we're using session tokens (no sensitive data in requests)
  const isProduction = process.env.NODE_ENV === 'production';
  const shouldAllowOrigin = origin && (allowedOrigins.includes(origin) || isProduction);

  // Handle preflight requests
  if (request.method === 'OPTIONS') {
    const response = new NextResponse(null, { status: 200 });

    if (shouldAllowOrigin) {
      response.headers.set('Access-Control-Allow-Origin', origin);
    }

    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    response.headers.set('Access-Control-Max-Age', '86400');

    return response;
  }

  // Handle actual requests
  const response = NextResponse.next();

  if (shouldAllowOrigin) {
    response.headers.set('Access-Control-Allow-Origin', origin);
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }

  return response;
}

// Apply middleware only to API routes
export const config = {
  matcher: '/api/:path*',
};

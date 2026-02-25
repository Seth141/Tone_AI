import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { ONBOARDING_COMPLETE_COOKIE } from '@/lib/constants/onboarding';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip framework/internal assets and API routes.
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname === '/favicon.ico' ||
    pathname.startsWith('/favicon.') ||
    /\.[a-zA-Z0-9]+$/.test(pathname)
  ) {
    return NextResponse.next();
  }

  const done = request.cookies.get(ONBOARDING_COMPLETE_COOKIE)?.value === '1';
  const isOnboardingRoute = pathname.startsWith('/onboarding');

  if (!done && !isOnboardingRoute) {
    return NextResponse.redirect(new URL('/onboarding', request.url));
  }

  return NextResponse.next();
}

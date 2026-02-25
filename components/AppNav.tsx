'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';

const NAV_ITEMS = [
  {
    href: '/dashboard',
    label: 'Home',
    icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
  },
  {
    href: '/workout',
    label: 'Workout',
    icon: 'M13 10V3L4 14h7v7l9-11h-7z',
  },
  {
    href: '/progress',
    label: 'Progress',
    icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  },
  {
    href: '/nutrition',
    label: 'Wellness',
    icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
  },
];

const HIDE_ON = ['/', '/onboarding'];

function NavItem({ href, label, icon, active }: {
  href: string; label: string; icon: string; active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      className="relative flex flex-col items-center gap-0.5 p-2 rounded-xl group select-none"
    >
      {active && (
        <motion.div
          layoutId="nav-active"
          className="absolute inset-0 rounded-xl"
          style={{ background: 'rgba(0,0,0,0.06)' }}
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
        />
      )}
      <svg
        className="w-5 h-5 relative z-10 transition-colors duration-150"
        style={{ color: active ? 'var(--ink-900)' : 'var(--ink-300)' }}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={active ? 2 : 1.5}
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d={icon} />
      </svg>
      <span
        className="text-[9px] relative z-10 font-dot transition-colors duration-150"
        style={{ color: active ? 'var(--ink-900)' : 'var(--ink-300)' }}
      >
        {label}
      </span>
    </Link>
  );
}

const NAV_STYLE: React.CSSProperties = {
  background: 'rgba(253,251,247,0.92)',
  borderColor: 'rgba(0,0,0,0.07)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  zIndex: 100,
};

export function AppNav() {
  const pathname = usePathname();

  // Hide on auth/onboarding screens
  if (HIDE_ON.some((p) => pathname === p || pathname.startsWith('/onboarding'))) {
    return null;
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className="hidden md:flex fixed left-0 top-0 bottom-0 w-20 flex-col items-center pt-8 pb-6 gap-5 border-r"
        style={NAV_STYLE}
      >
        {/* Logo */}
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center mb-2 shrink-0"
          style={{ background: 'var(--ink-900)' }}
        >
          <svg className="w-4 h-4" style={{ color: 'var(--cream-50)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>

        {NAV_ITEMS.map((item) => (
          <NavItem
            key={item.href}
            {...item}
            active={pathname === item.href || pathname.startsWith(item.href + '/')}
          />
        ))}
      </aside>

      {/* Mobile bottom nav */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 flex items-center justify-around h-16 px-2 border-t"
        style={NAV_STYLE}
      >
        {NAV_ITEMS.map((item) => (
          <NavItem
            key={item.href}
            {...item}
            active={pathname === item.href || pathname.startsWith(item.href + '/')}
          />
        ))}
      </nav>
    </>
  );
}

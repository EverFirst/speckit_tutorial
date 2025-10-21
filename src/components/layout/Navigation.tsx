'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo } from 'react';

interface NavItem {
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Expenses', href: '/expenses' },
  { label: 'Add Expense', href: '/expenses/add' }
];

function getIsActive(pathname: string, href: string) {
  if (href === '/dashboard') {
    return pathname === '/dashboard' || pathname === '/';
  }

  if (href === '/expenses') {
    return pathname === '/expenses' || pathname.startsWith('/expenses/');
  }

  return pathname === href;
}

export default function Navigation() {
  const pathname = usePathname();

  const items = useMemo(() => (
    NAV_ITEMS.map((item) => ({
      ...item,
      isActive: getIsActive(pathname ?? '/', item.href)
    }))
  ), [pathname]);

  return (
    <header className="bg-white shadow-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/dashboard"
          className="text-lg font-semibold text-gray-900"
        >
          Personal Expense Tracker
        </Link>

        <nav aria-label="Primary navigation">
          <ul className="flex items-center gap-2">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`inline-flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    item.isActive
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

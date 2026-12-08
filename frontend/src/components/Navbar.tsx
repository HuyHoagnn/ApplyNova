'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const navItems = [
    { href: '/jobs', label: 'Việc làm' },
    { href: '/cv-builder', label: 'Hồ sơ & CV' },
    { href: '/companies', label: 'Công ty' },
    { href: '/talents', label: 'Chợ CV' },
  ];

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-1.5">
            <span className="text-2xl font-extrabold tracking-tight text-[#00B14F]">
              Apply<span className="text-slate-900">Nova</span>
            </span>
            <span className="rounded bg-[#E5F7ED] px-1.5 py-0.5 text-[10px] font-semibold text-[#00B14F]">
              NHÓM 12
            </span>
          </Link>

          <nav className="hidden items-center gap-2 md:flex">
            {navItems.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? 'text-[#00B14F]'
                      : 'text-slate-700 hover:text-[#00B14F]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:border-[#00B14F] hover:text-[#00B14F]"
              >
                <LayoutDashboard className="h-4 w-4 text-[#00B14F]" />
                <span>{user.full_name}</span>
              </Link>
              <button
                onClick={handleLogout}
                title="Đăng xuất"
                className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-md border border-[#00B14F] px-4 py-1.5 text-sm font-semibold text-[#00B14F] hover:bg-[#E5F7ED]"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-[#00B14F] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[#009643]"
              >
                Đăng ký
              </Link>
              <Link
                href="/dashboard"
                className="hidden rounded-md bg-slate-900 px-4 py-1.5 text-sm font-semibold text-white hover:bg-slate-800 sm:inline-block"
              >
                Đăng tuyển &amp; tìm hồ sơ
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

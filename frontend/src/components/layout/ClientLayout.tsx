'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { usePathname, useRouter } from 'next/navigation';
import Sidebar from './Sidebar';
import { getStoredUser } from '@/lib/auth';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const { initialize, isAuthenticated, user } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    initialize();
  }, []);

  useEffect(() => {
    if (pathname === '/login') return;
    const storedUser = getStoredUser();
    if (!storedUser) {
      router.push('/login');
      return;
    }
    const rolePath = `/${storedUser.role}`;
    if (pathname === '/') {
      router.push(rolePath);
    } else if (pathname.startsWith('/admin') && storedUser.role !== 'admin') {
      router.push(`/${storedUser.role}`);
    } else if (pathname.startsWith('/doctor') && storedUser.role !== 'doctor') {
      router.push(`/${storedUser.role}`);
    } else if (pathname.startsWith('/patient') && storedUser.role !== 'patient') {
      router.push(`/${storedUser.role}`);
    }
  }, [pathname]);

  const isLoginPage = pathname === '/login';

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!isAuthenticated && pathname !== '/login') {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="transition-all duration-300 pl-64 rtl:pl-0 rtl:pr-64">
        <div className="min-h-screen">{children}</div>
      </main>
    </div>
  );
}

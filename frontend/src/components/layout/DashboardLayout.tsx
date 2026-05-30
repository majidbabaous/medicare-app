'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Sidebar from './Sidebar';
import { Loader2 } from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
  allowedRole: string;
}

export default function DashboardLayout({ children, allowedRole }: DashboardLayoutProps) {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    } else if (user?.role !== allowedRole) {
      if (user?.role === 'admin') router.push('/admin');
      else if (user?.role === 'doctor') router.push('/doctor');
      else router.push('/patient');
    }
  }, [isAuthenticated, user, allowedRole, router]);

  if (!isAuthenticated || user?.role !== allowedRole) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 ml-64 rtl:mr-64 rtl:ml-0">
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}

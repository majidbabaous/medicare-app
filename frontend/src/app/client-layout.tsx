'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const { initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  return <>{children}</>;
}

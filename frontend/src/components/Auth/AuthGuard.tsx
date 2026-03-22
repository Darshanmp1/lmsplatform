'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Spinner from '@/components/common/Spinner';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loadFromStorage } = useAuthStore();
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    loadFromStorage();
    setChecked(true);
  }, [loadFromStorage]);

  useEffect(() => {
    if (checked && !isAuthenticated) {
      router.push('/auth/login');
    }
  }, [checked, isAuthenticated, router]);

  if (!checked) return <Spinner />;
  if (!isAuthenticated) return <Spinner />;

  return <>{children}</>;
}

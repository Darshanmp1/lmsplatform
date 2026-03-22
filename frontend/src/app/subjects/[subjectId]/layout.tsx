'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import SubjectSidebar from '@/components/Sidebar/SubjectSidebar';
import AppShell from '@/components/Layout/AppShell';
import AuthGuard from '@/components/Auth/AuthGuard';
import { useSidebarStore } from '@/store/sidebarStore';
import apiClient from '@/lib/apiClient';

export default function SubjectLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const subjectId = params.subjectId as string;
  const { setSections, setLoading } = useSidebarStore();

  useEffect(() => {
    setLoading(true);
    apiClient
      .get(`/api/subjects/${subjectId}/tree`)
      .then((res) => setSections(res.data.sections, res.data.title))
      .catch(() => setLoading(false));
  }, [subjectId, setSections, setLoading]);

  return (
    <AuthGuard>
      <AppShell>
        <div className="flex">
          <SubjectSidebar />
          <div className="flex-1 min-h-[calc(100vh-64px)]">{children}</div>
        </div>
      </AppShell>
    </AuthGuard>
  );
}

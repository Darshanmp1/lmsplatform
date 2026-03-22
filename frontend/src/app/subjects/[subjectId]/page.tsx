'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import apiClient from '@/lib/apiClient';
import Spinner from '@/components/common/Spinner';

export default function SubjectOverviewPage() {
  const params = useParams();
  const router = useRouter();
  const subjectId = params.subjectId as string;
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get(`/api/subjects/${subjectId}/first-video`)
      .then((res) => {
        if (res.data.videoId) {
          router.replace(`/subjects/${subjectId}/video/${res.data.videoId}`);
        } else {
          setLoading(false);
        }
      })
      .catch(() => setLoading(false));
  }, [subjectId, router]);

  if (loading) return <Spinner size="lg" />;

  return (
    <div className="flex items-center justify-center h-full p-12">
      <div className="text-center">
        <div className="text-6xl mb-4">📚</div>
        <h2 className="text-xl font-semibold text-slate-700">No videos available yet</h2>
        <p className="text-slate-500 mt-2">This subject doesn&apos;t have any videos yet.</p>
      </div>
    </div>
  );
}

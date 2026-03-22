'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/Layout/AppShell';
import AuthGuard from '@/components/Auth/AuthGuard';
import Spinner from '@/components/common/Spinner';
import VideoProgressBar from '@/components/Video/VideoProgressBar';
import apiClient from '@/lib/apiClient';
import { getSubjectProgress } from '@/lib/progress';

interface EnrolledSubject {
  id: number;
  title: string;
  slug: string;
  description: string;
  thumbnail_url: string | null;
  progress: { total: number; completed: number; percent: number };
}

export default function ProfilePage() {
  const [subjects, setSubjects] = useState<EnrolledSubject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get('/api/subjects')
      .then(async (res) => {
        const subs = res.data.subjects;
        const withProgress = await Promise.all(
          subs.map(async (s: any) => {
            try {
              const prog = await getSubjectProgress(s.id);
              return { ...s, progress: prog };
            } catch {
              return { ...s, progress: { total: 0, completed: 0, percent: 0 } };
            }
          })
        );
        setSubjects(withProgress.filter((s: EnrolledSubject) => s.progress.completed > 0));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <AuthGuard>
      <AppShell>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-3xl font-bold text-slate-900 mb-8">My Learning Progress</h1>

          {loading ? (
            <Spinner size="lg" />
          ) : subjects.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">🎯</div>
              <h2 className="text-xl font-semibold text-slate-700">No courses started yet</h2>
              <p className="text-slate-500 mt-2">
                Head to the{' '}
                <Link href="/" className="text-indigo-600 font-semibold hover:underline">
                  home page
                </Link>{' '}
                to start learning!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {subjects.map((subject) => (
                <Link
                  key={subject.id}
                  href={`/subjects/${subject.id}`}
                  className="block bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg hover:border-indigo-200 transition-all duration-200"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex items-center justify-center shrink-0">
                      {subject.thumbnail_url ? (
                        <img
                          src={subject.thumbnail_url}
                          alt={subject.title}
                          className="w-full h-full object-cover rounded-xl"
                        />
                      ) : (
                        <span className="text-2xl">📖</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-slate-800 text-lg">{subject.title}</h3>
                      <p className="text-sm text-slate-500 mt-1 line-clamp-1">{subject.description}</p>
                      <div className="mt-3">
                        <VideoProgressBar
                          percent={subject.progress.percent}
                          completed={subject.progress.completed}
                          total={subject.progress.total}
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </AppShell>
    </AuthGuard>
  );
}

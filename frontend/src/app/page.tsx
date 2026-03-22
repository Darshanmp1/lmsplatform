'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/Layout/AppShell';
import Spinner from '@/components/common/Spinner';
import apiClient from '@/lib/apiClient';
import { useAuthStore } from '@/store/authStore';

interface Subject {
  id: number;
  title: string;
  slug: string;
  description: string;
  thumbnail_url: string | null;
  is_published: boolean;
  total_videos: number;
  total_duration_seconds: number;
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export default function HomePage() {
  const [subjects, setSubjectes] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const { loadFromStorage } = useAuthStore();

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  useEffect(() => {
    apiClient
      .get('/api/subjects')
      .then((res) => setSubjectes(res.data.subjects))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-extrabold tracking-tight">
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">
              Learn Anything
            </span>
            <br />
            <span className="text-slate-900 font-bold">At Your Own Pace</span>
          </h1>
          <p className="mt-4 text-lg text-slate-500 max-w-2xl mx-auto">
            Structured video courses with progress tracking. Watch, learn, and master new skills.
          </p>
        </div>

        {loading ? (
          <Spinner size="lg" />
        ) : subjects.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📚</div>
            <h2 className="text-xl font-semibold text-slate-700">No courses available yet</h2>
            <p className="text-slate-500 mt-2">Check back soon for new content!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {subjects.map((subject) => (
              <Link
                key={subject.id}
                href={`/subjects/${subject.id}`}
                className="group block bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-[0_10px_40px_-15px_rgba(0,0,0,0.1)] hover:shadow-[0_20px_60px_-10px_rgba(0,0,0,0.2)] hover:border-indigo-400 transition-all duration-500 transform hover:-translate-y-2"
              >
                <div className="relative h-56 bg-gradient-to-br from-indigo-50 to-purple-50 group-hover:scale-105 transition-transform duration-700">
                  {subject.thumbnail_url ? (
                    <img
                      src={subject.thumbnail_url}
                      alt={subject.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        // Fallback from maxresdefault to hqdefault
                        if (e.currentTarget.src.includes('maxresdefault')) {
                          e.currentTarget.src = e.currentTarget.src.replace('maxresdefault', 'hqdefault');
                        }
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl">
                      📚
                    </div>
                  )}
                  {/* Stats Overlay */}
                  <div className="absolute top-4 right-4 flex space-x-2">
                    <span className="bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-slate-700 shadow-sm uppercase tracking-wider">
                      {subject.total_videos} Videos
                    </span>
                    <span className="bg-indigo-600/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-white shadow-sm uppercase tracking-wider">
                      {formatDuration(subject.total_duration_seconds)}
                    </span>
                  </div>
                </div>
                <div className="p-8">
                  <h3 className="font-bold text-2xl text-slate-900 group-hover:text-indigo-600 transition-colors duration-300">
                    {subject.title}
                  </h3>
                  <p className="mt-3 text-slate-500 text-sm line-clamp-2 leading-relaxed h-[2.5rem]">
                    {subject.description}
                  </p>
                  
                  <div className="mt-6 pt-6 border-t border-slate-100 flex items-center justify-between">
                    <div className="inline-flex items-center text-sm font-bold text-indigo-600 group-hover:gap-2 transition-all duration-300">
                      View Course <span className="text-lg">→</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}

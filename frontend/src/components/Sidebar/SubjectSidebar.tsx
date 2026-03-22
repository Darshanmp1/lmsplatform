'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useSidebarStore } from '@/store/sidebarStore';

function SectionItem({
  section,
  subjectId,
  activeVideoId,
}: {
  section: { id: number; title: string; videos: Array<{ id: number; title: string; duration_seconds: number | null; is_completed: boolean; locked: boolean }> };
  subjectId: string;
  activeVideoId?: string;
}) {
  return (
    <div className="mb-4">
      <h3 className="px-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
        {section.title}
      </h3>
      <ul className="space-y-0.5">
        {section.videos.map((video) => {
          const isActive = activeVideoId === String(video.id);
          return (
            <li key={video.id}>
              {video.locked ? (
                <div className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-400 cursor-not-allowed">
                  <span className="text-base">🔒</span>
                  <span className="truncate">{video.title}</span>
                </div>
              ) : (
                <Link
                  href={`/subjects/${subjectId}/video/${video.id}`}
                  className={`flex items-center gap-3 px-4 py-2.5 text-sm rounded-lg mx-2 transition-all duration-150 ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 font-semibold border-l-3 border-indigo-500'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="text-base">
                    {video.is_completed ? '✅' : '▶️'}
                  </span>
                  <span className="truncate flex-1">{video.title}</span>
                  {video.duration_seconds && (
                    <span className="text-xs text-slate-400">
                      {Math.floor(video.duration_seconds / 60)}m
                    </span>
                  )}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function SubjectSidebar() {
  const params = useParams();
  const subjectId = params.subjectId as string;
  const videoId = params.videoId as string;
  const { sections, subjectTitle, isLoading } = useSidebarStore();

  if (isLoading) {
    return (
      <div className="w-72 bg-white border-r border-slate-200 flex items-center justify-center">
        <div className="animate-spin h-6 w-6 border-2 border-indigo-500 rounded-full border-t-transparent" />
      </div>
    );
  }

  return (
    <aside className="w-72 bg-white border-r border-slate-200 overflow-y-auto h-[calc(100vh-64px)] sticky top-16">
      <div className="p-4 border-b border-slate-100">
        <h2 className="font-bold text-lg text-slate-800 truncate">{subjectTitle}</h2>
      </div>
      <nav className="py-3">
        {sections.map((section) => (
          <SectionItem
            key={section.id}
            section={section}
            subjectId={subjectId}
            activeVideoId={videoId}
          />
        ))}
      </nav>
    </aside>
  );
}

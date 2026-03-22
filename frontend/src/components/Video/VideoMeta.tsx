import Link from 'next/link';

interface VideoMetaProps {
  title: string;
  description?: string | null;
  prevVideoId?: number | null;
  nextVideoId?: number | null;
  subjectId: number;
}

export default function VideoMeta({ title, description, prevVideoId, nextVideoId, subjectId }: VideoMetaProps) {
  return (
    <div className="mt-6 space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      {description && <p className="text-slate-600 leading-relaxed">{description}</p>}

      <div className="flex items-center gap-3 pt-2">
        {prevVideoId ? (
          <Link
            href={`/subjects/${subjectId}/video/${prevVideoId}`}
            className="px-4 py-2 text-sm font-medium border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
          >
            ← Previous
          </Link>
        ) : (
          <span className="px-4 py-2 text-sm text-slate-300 border border-slate-100 rounded-lg">← Previous</span>
        )}
        {nextVideoId ? (
          <Link
            href={`/subjects/${subjectId}/video/${nextVideoId}`}
            className="px-4 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Next →
          </Link>
        ) : (
          <span className="px-4 py-2 text-sm text-slate-300 border border-slate-100 rounded-lg">Next →</span>
        )}
      </div>
    </div>
  );
}

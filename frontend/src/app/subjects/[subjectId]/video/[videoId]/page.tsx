'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import VideoPlayer from '@/components/Video/VideoPlayer';
import VideoMeta from '@/components/Video/VideoMeta';
import Spinner from '@/components/common/Spinner';
import apiClient from '@/lib/apiClient';
import { getVideoProgress } from '@/lib/progress';
import { useSidebarStore } from '@/store/sidebarStore';

interface VideoData {
  id: number;
  title: string;
  description: string | null;
  youtube_url: string;
  duration_seconds: number | null;
  subject_id: number;
  prev_video_id: number | null;
  next_video_id: number | null;
  locked: boolean;
  unlock_reason: string | null;
}

export default function VideoPage() {
  const params = useParams();
  const router = useRouter();
  const subjectId = params.subjectId as string;
  const videoId = params.videoId as string;
  const [video, setVideo] = useState<VideoData | null>(null);
  const [startAt, setStartAt] = useState(0);
  const [loading, setLoading] = useState(true);
  const { markVideoCompleted, unlockNextVideo } = useSidebarStore();

  useEffect(() => {
    setLoading(true);
    Promise.all([
      apiClient.get(`/api/videos/${videoId}`),
      getVideoProgress(parseInt(videoId)).catch(() => ({ last_position_seconds: 0, is_completed: false })),
    ])
      .then(([videoRes, progress]) => {
        setVideo(videoRes.data);
        setStartAt(progress.last_position_seconds || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [videoId]);

  const handleComplete = useCallback(() => {
    const vid = parseInt(videoId);
    markVideoCompleted(vid);
    unlockNextVideo(vid);
    if (video?.next_video_id) {
      setTimeout(() => {
        router.push(`/subjects/${subjectId}/video/${video.next_video_id}`);
      }, 1500);
    }
  }, [videoId, video, subjectId, router, markVideoCompleted, unlockNextVideo]);

  if (loading) return <Spinner size="lg" />;

  if (!video) {
    return (
      <div className="flex items-center justify-center h-full p-12">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-xl font-semibold text-slate-700">Video not found</h2>
        </div>
      </div>
    );
  }

  if (video.locked) {
    return (
      <div className="flex items-center justify-center h-full p-12">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-xl font-semibold text-slate-700">Video Locked</h2>
          <p className="text-slate-500 mt-2">{video.unlock_reason || 'Complete the previous video to unlock this one.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 lg:p-8">
      <VideoPlayer
        youtubeUrl={video.youtube_url}
        videoId={video.id}
        startAt={startAt}
        onComplete={handleComplete}
      />
      <VideoMeta
        title={video.title}
        description={video.description}
        prevVideoId={video.prev_video_id}
        nextVideoId={video.next_video_id}
        subjectId={video.subject_id}
      />
    </div>
  );
}

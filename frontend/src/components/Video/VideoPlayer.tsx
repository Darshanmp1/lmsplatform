'use client';

import { useEffect, useRef, useCallback } from 'react';
import YouTube, { YouTubeEvent } from 'react-youtube';
import { sendProgressDebounced, resetProgressTracker } from '@/lib/progress';

interface VideoPlayerProps {
  youtubeUrl: string;
  videoId: number;
  startAt?: number;
  onComplete?: () => void;
}

export function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(url)) return url;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

export default function VideoPlayer({ youtubeUrl, videoId, startAt = 0, onComplete }: VideoPlayerProps) {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const playerRef = useRef<any>(null);
  const completedRef = useRef(false);

  const ytId = extractYouTubeId(youtubeUrl);

  if (!ytId) {
    return (
      <div className="flex items-center justify-center w-full h-64 bg-gray-100 rounded-lg">
        <p className="text-gray-500">Invalid or missing video URL.</p>
      </div>
    );
  }

  useEffect(() => {
    resetProgressTracker();
    completedRef.current = false;
    return () => {
      resetProgressTracker();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [videoId]);

  const onReady = useCallback(
    (event: YouTubeEvent) => {
      playerRef.current = event.target;
      if (startAt > 0) event.target.seekTo(startAt, true);
    },
    [startAt]
  );

  const onStateChange = useCallback(
    (event: YouTubeEvent) => {
      const state = event.data;
      // Playing = 1
      if (state === 1) {
        if (!intervalRef.current) {
          intervalRef.current = setInterval(() => {
            if (playerRef.current) {
              const pos = playerRef.current.getCurrentTime();
              sendProgressDebounced(videoId, pos, false);
            }
          }, 5000);
        }
      } else {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      }
      // Ended = 0
      if (state === 0 && !completedRef.current) {
        completedRef.current = true;
        sendProgressDebounced(videoId, playerRef.current?.getDuration() || 0, true);
        if (onComplete) onComplete();
      }
    },
    [videoId, onComplete]
  );

  return (
    <div className="w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-xl">
      <YouTube
        videoId={ytId}
        opts={{
          width: '100%',
          height: '100%',
          playerVars: {
            autoplay: 0,
            modestbranding: 1,
            rel: 0,
          },
        }}
        className="w-full h-full"
        iframeClassName="w-full h-full"
        onReady={onReady}
        onStateChange={onStateChange}
      />
    </div>
  );
}

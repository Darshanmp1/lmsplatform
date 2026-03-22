import { Section, Video } from '@prisma/client';

export interface FlatVideo {
  videoId: number;
  sectionId: number;
  globalIndex: number;
  orderIndex: number;
  sectionOrderIndex: number;
  youtube_url: string;
}

/**
 * Flatten all videos across sections into a single ordered sequence.
 * Sections are sorted by order_index, then videos within each section by order_index.
 */
export function flattenVideos(
  sections: (Section & { videos: Video[] })[]
): FlatVideo[] {
  const sorted = [...sections].sort((a, b) => a.order_index - b.order_index);
  const result: FlatVideo[] = [];
  let globalIndex = 0;

  for (const section of sorted) {
    const sortedVideos = [...section.videos].sort((a, b) => a.order_index - b.order_index);
    for (const video of sortedVideos) {
      result.push({
        videoId: video.id,
        sectionId: section.id,
        globalIndex,
        orderIndex: video.order_index,
        sectionOrderIndex: section.order_index,
        youtube_url: video.youtube_url,
      });
      globalIndex++;
    }
  }

  return result;
}

/**
 * Get the previous and next video IDs in the global sequence for a given video.
 */
export function getAdjacentVideos(
  flatVideos: FlatVideo[],
  videoId: number
): { prevVideoId: number | null; nextVideoId: number | null } {
  const index = flatVideos.findIndex((v) => v.videoId === videoId);
  if (index === -1) {
    return { prevVideoId: null, nextVideoId: null };
  }

  return {
    prevVideoId: index > 0 ? flatVideos[index - 1].videoId : null,
    nextVideoId: index < flatVideos.length - 1 ? flatVideos[index + 1].videoId : null,
  };
}

/**
 * Check if a video is unlocked based on the completion status of the previous video.
 * The first video in the sequence is always unlocked.
 */
export function isVideoUnlocked(
  flatVideos: FlatVideo[],
  videoId: number,
  completedVideoIds: Set<number>
): { unlocked: boolean; reason?: string } {
  const index = flatVideos.findIndex((v) => v.videoId === videoId);
  if (index === -1) {
    return { unlocked: false, reason: 'Video not found in sequence' };
  }

  // First video is always unlocked
  if (index === 0) {
    return { unlocked: true };
  }

  const prevVideo = flatVideos[index - 1];
  if (completedVideoIds.has(prevVideo.videoId)) {
    return { unlocked: true };
  }

  return {
    unlocked: false,
    reason: `Previous video (ID: ${prevVideo.videoId}) must be completed first`,
  };
}

/**
 * Get the first video in the sequence that is not yet completed (i.e., the first unlocked video).
 */
export function getFirstUnlockedVideo(
  flatVideos: FlatVideo[],
  completedVideoIds: Set<number>
): number | null {
  if (flatVideos.length === 0) return null;

  for (const video of flatVideos) {
    if (!completedVideoIds.has(video.videoId)) {
      return video.videoId;
    }
  }

  // All completed, return last video
  return flatVideos[flatVideos.length - 1].videoId;
}

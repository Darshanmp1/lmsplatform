import { videoRepository } from './repository';
import { createError } from '../../middleware/errorHandler';
import { flattenVideos, getAdjacentVideos, isVideoUnlocked } from '../../utils/ordering';
import prisma from '../../config/db';

export class VideoService {
  async getVideoMeta(videoId: number, userId?: number) {
    const video = await videoRepository.findById(videoId);
    if (!video) {
      throw createError('Video not found', 404);
    }

    const sections = video.section.subject.sections;
    const flatVideos = flattenVideos(sections);
    const adjacent = getAdjacentVideos(flatVideos, videoId);

    // Get completion status
    let completedVideoIds = new Set<number>();
    if (userId) {
      const progress = await prisma.videoProgress.findMany({
        where: {
          user_id: userId,
          video_id: { in: flatVideos.map((v) => v.videoId) },
          is_completed: true,
        },
        select: { video_id: true },
      });
      completedVideoIds = new Set(progress.map((p) => p.video_id));
    }

    const lockStatus = isVideoUnlocked(flatVideos, videoId, completedVideoIds);

    return {
      id: video.id,
      title: video.title,
      description: video.description,
      youtube_url: video.youtube_url,
      duration_seconds: video.duration_seconds,
      section_id: video.section_id,
      subject_id: video.section.subject.id,
      prev_video_id: adjacent.prevVideoId,
      next_video_id: adjacent.nextVideoId,
      locked: !lockStatus.unlocked,
      unlock_reason: lockStatus.reason || null,
    };
  }
}

export const videoService = new VideoService();

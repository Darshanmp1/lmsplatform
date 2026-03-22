import { subjectRepository } from './repository';
import { createError } from '../../middleware/errorHandler';
import { flattenVideos, isVideoUnlocked, getFirstUnlockedVideo } from '../../utils/ordering';
import prisma from '../../config/db';

export class SubjectService {
  async listPublished(page: number, limit: number) {
    return subjectRepository.findPublished(page, limit);
  }

  async getById(id: number) {
    const subject = await subjectRepository.findById(id);
    if (!subject) {
      throw createError('Subject not found', 404);
    }
    return subject;
  }

  async getTree(subjectId: number, userId?: number) {
    const subject = await subjectRepository.findByIdWithSectionsAndVideos(subjectId);
    if (!subject) {
      throw createError('Subject not found', 404);
    }

    const flatVideos = flattenVideos(subject.sections);

    // Get completion status for authenticated user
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

    const tree = subject.sections.map((section) => ({
      id: section.id,
      title: section.title,
      order_index: section.order_index,
      videos: section.videos.map((video) => {
        const lockStatus = isVideoUnlocked(flatVideos, video.id, completedVideoIds);
        return {
          id: video.id,
          title: video.title,
          duration_seconds: video.duration_seconds,
          order_index: video.order_index,
          is_completed: completedVideoIds.has(video.id),
          locked: !lockStatus.unlocked,
        };
      }),
    }));

    return {
      id: subject.id,
      title: subject.title,
      slug: subject.slug,
      description: subject.description,
      thumbnail_url: subject.thumbnail_url,
      sections: tree,
    };
  }

  async getFirstVideo(subjectId: number, userId?: number) {
    const subject = await subjectRepository.findByIdWithSectionsAndVideos(subjectId);
    if (!subject) {
      throw createError('Subject not found', 404);
    }

    const flatVideos = flattenVideos(subject.sections);
    if (flatVideos.length === 0) {
      return { videoId: null };
    }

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

    const videoId = getFirstUnlockedVideo(flatVideos, completedVideoIds);
    return { videoId };
  }

  async generateThumbnail(subjectId: number) {
    const subject = await subjectRepository.findByIdWithSectionsAndVideos(subjectId);
    if (!subject) {
      throw createError('Subject not found', 404);
    }

    const flatVideos = flattenVideos(subject.sections);
    if (flatVideos.length === 0) {
      throw createError('Subject has no videos to generate thumbnail from', 400);
    }

    // Get first video's YouTube ID
    const firstVideoUrl = flatVideos[0].youtube_url;
    
    // Simple extraction logic
    let videoId = '';
    if (firstVideoUrl.includes('watch?v=')) {
      videoId = firstVideoUrl.split('watch?v=')[1].split('&')[0];
    } else if (firstVideoUrl.includes('youtu.be/')) {
      videoId = firstVideoUrl.split('youtu.be/')[1].split('?')[0];
    } else if (firstVideoUrl.includes('embed/')) {
      videoId = firstVideoUrl.split('embed/')[1].split('?')[0];
    } else {
      // Fallback if it's already an ID
      videoId = firstVideoUrl;
    }

    const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;

    await prisma.subject.update({
      where: { id: subjectId },
      data: { thumbnail_url: thumbnailUrl }
    });

    return { thumbnail_url: thumbnailUrl };
  }
}

export const subjectService = new SubjectService();

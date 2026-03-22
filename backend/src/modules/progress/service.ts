import { progressRepository } from './repository';
import { createError } from '../../middleware/errorHandler';
import prisma from '../../config/db';

export class ProgressService {
  async getSubjectProgress(userId: number, subjectId: number) {
    // Verify subject exists
    const subject = await prisma.subject.findUnique({ where: { id: subjectId } });
    if (!subject) {
      throw createError('Subject not found', 404);
    }
    return progressRepository.getSubjectProgress(userId, subjectId);
  }

  async getVideoProgress(userId: number, videoId: number) {
    const progress = await progressRepository.findByUserAndVideo(userId, videoId);
    return {
      last_position_seconds: progress?.last_position_seconds || 0,
      is_completed: progress?.is_completed || false,
    };
  }

  async updateVideoProgress(userId: number, videoId: number, lastPositionSeconds: number, isCompleted: boolean) {
    // Verify video exists
    const video = await prisma.video.findUnique({ where: { id: videoId } });
    if (!video) {
      throw createError('Video not found', 404);
    }

    // Cap position between 0 and duration_seconds
    let cappedPosition = Math.max(0, lastPositionSeconds);
    if (video.duration_seconds !== null) {
      cappedPosition = Math.min(cappedPosition, video.duration_seconds);
    }

    const progress = await progressRepository.upsert(userId, videoId, cappedPosition, isCompleted);
    return {
      id: progress.id,
      last_position_seconds: progress.last_position_seconds,
      is_completed: progress.is_completed,
      completed_at: progress.completed_at,
    };
  }
}

export const progressService = new ProgressService();

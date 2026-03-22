import prisma from '../../config/db';

export class ProgressRepository {
  async findByUserAndVideo(userId: number, videoId: number) {
    return prisma.videoProgress.findUnique({
      where: {
        user_id_video_id: { user_id: userId, video_id: videoId },
      },
    });
  }

  async upsert(userId: number, videoId: number, lastPositionSeconds: number, isCompleted: boolean) {
    return prisma.videoProgress.upsert({
      where: {
        user_id_video_id: { user_id: userId, video_id: videoId },
      },
      create: {
        user_id: userId,
        video_id: videoId,
        last_position_seconds: lastPositionSeconds,
        is_completed: isCompleted,
        completed_at: isCompleted ? new Date() : null,
      },
      update: {
        last_position_seconds: lastPositionSeconds,
        is_completed: isCompleted,
        completed_at: isCompleted ? new Date() : undefined,
      },
    });
  }

  async getSubjectProgress(userId: number, subjectId: number) {
    const videos = await prisma.video.findMany({
      where: {
        section: { subject_id: subjectId },
      },
      select: { id: true },
    });

    const videoIds = videos.map((v) => v.id);
    if (videoIds.length === 0) {
      return { total: 0, completed: 0, percent: 0, last_video_id: null };
    }

    const progress = await prisma.videoProgress.findMany({
      where: {
        user_id: userId,
        video_id: { in: videoIds },
      },
      orderBy: { updated_at: 'desc' },
    });

    const completed = progress.filter((p) => p.is_completed).length;
    const lastProgress = progress.length > 0 ? progress[0] : null;

    return {
      total: videoIds.length,
      completed,
      percent: Math.round((completed / videoIds.length) * 100),
      last_video_id: lastProgress?.video_id || null,
    };
  }
}

export const progressRepository = new ProgressRepository();

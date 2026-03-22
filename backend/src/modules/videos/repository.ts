import prisma from '../../config/db';

export class VideoRepository {
  async findById(id: number) {
    return prisma.video.findUnique({
      where: { id },
      include: {
        section: {
          include: {
            subject: {
              include: {
                sections: {
                  orderBy: { order_index: 'asc' },
                  include: {
                    videos: {
                      orderBy: { order_index: 'asc' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });
  }
}

export const videoRepository = new VideoRepository();

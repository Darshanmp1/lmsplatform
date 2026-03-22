import prisma from '../../config/db';

export class SubjectRepository {
  async findPublished(page: number = 1, limit: number = 12) {
    const skip = (page - 1) * limit;
    const [subjectsRaw, total] = await Promise.all([
      prisma.subject.findMany({
        where: { is_published: true },
        include: {
          _count: {
            select: { sections: true }
          },
          sections: {
            include: {
              _count: {
                select: { videos: true }
              },
              videos: {
                select: { duration_seconds: true }
              }
            }
          }
        },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
      }),
      prisma.subject.count({ where: { is_published: true } }),
    ]);

    const subjects = subjectsRaw.map(subject => {
      let total_videos = 0;
      let total_duration_seconds = 0;
      
      subject.sections.forEach(section => {
        total_videos += section._count.videos;
        section.videos.forEach(video => {
          total_duration_seconds += (video.duration_seconds || 0);
        });
      });

      // Remove the detailed sections/videos from the list response to keep it light
      const { sections, ...subjectData } = subject;
      return {
        ...subjectData,
        total_videos,
        total_duration_seconds
      };
    });

    return {
      subjects,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: number) {
    const subject = await prisma.subject.findUnique({
      where: { id },
      include: {
        sections: {
          include: {
            videos: {
              select: { duration_seconds: true }
            }
          }
        }
      }
    });

    if (!subject) return null;

    let total_videos = 0;
    let total_duration_seconds = 0;

    subject.sections.forEach(section => {
      total_videos += section.videos.length;
      section.videos.forEach(video => {
        total_duration_seconds += (video.duration_seconds || 0);
      });
    });

    const { sections, ...subjectData } = subject;
    return {
      ...subjectData,
      total_videos,
      total_duration_seconds
    };
  }

  async findByIdWithSectionsAndVideos(id: number) {
    return prisma.subject.findUnique({
      where: { id },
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
    });
  }
}

export const subjectRepository = new SubjectRepository();

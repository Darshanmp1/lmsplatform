import prisma from '../../config/db';

export class SectionRepository {
  async findBySubjectId(subjectId: number) {
    return prisma.section.findMany({
      where: { subject_id: subjectId },
      orderBy: { order_index: 'asc' },
      include: {
        videos: {
          orderBy: { order_index: 'asc' },
        },
      },
    });
  }
}

export const sectionRepository = new SectionRepository();

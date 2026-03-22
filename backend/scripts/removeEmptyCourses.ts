import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log('Starting cleanup of 0-video courses...');
  
  // Find subjects that have NO videos in ANY of their sections
  const subjectsWithNoVideos = await prisma.subject.findMany({
    where: {
      sections: {
        none: {
          videos: {
            some: {}
          }
        }
      }
    },
    select: {
        id: true,
        title: true
    }
  });

  console.log(`Found ${subjectsWithNoVideos.length} courses with 0 videos.`);

  for (const subject of subjectsWithNoVideos) {
    console.log(`Deleting "${subject.title}" (id: ${subject.id})...`);
    
    // Deleting the subject will cascade delete sections because of the schema:
    // model Section { ... subject Subject @relation(fields: [subject_id], references: [id], onDelete: Cascade) ... }
    await prisma.subject.delete({
      where: { id: subject.id }
    });
  }

  console.log('Cleanup finished.');
}

main()
  .catch((e) => {
    console.error('Error during cleanup:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

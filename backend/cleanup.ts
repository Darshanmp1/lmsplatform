import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log('Starting cleanup...');
  
  // 1. Progress for test videos
  await prisma.videoProgress.deleteMany({
    where: {
      video: {
        title: {
          in: ['PV1', 'PV2']
        }
      }
    }
  });
  console.log('Deleted video progress for test videos.');

  // 2. Test videos
  await prisma.video.deleteMany({
    where: {
      title: {
        in: ['PV1', 'PV2']
      }
    }
  });
  console.log('Deleted test videos PV1/PV2.');

  // 3. Sections for test subject
  await prisma.section.deleteMany({
    where: {
      subject: {
        slug: 'progress-test-subject'
      }
    }
  });
  console.log('Deleted sections for progress-test-subject.');

  // 4. Test subject
  await prisma.subject.deleteMany({
    where: {
      slug: 'progress-test-subject'
    }
  });
  console.log('Deleted progress-test-subject.');

  console.log('Cleanup finished successfully.');
}

main()
  .catch((e) => {
    console.error('Error during cleanup:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

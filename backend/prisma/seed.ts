import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Mass update existing test videos to ensure valid real URLs are set across the board
  await prisma.video.updateMany({
    where: { title: 'PV1' },
    data: { youtube_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
  });
  
  await prisma.video.updateMany({
    where: { title: 'PV2' },
    data: { youtube_url: 'https://www.youtube.com/watch?v=9bZkp7q19f0' },
  });

  // 1 test user (email: test@test.com, password: password123)
  const password_hash = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'test@test.com' },
    update: { password_hash, name: 'Test User' },
    create: {
      email: 'test@test.com',
      password_hash,
      name: 'Test User',
    },
  });

  // 1 subject with slug, description, is_published: true
  const subject = await prisma.subject.upsert({
    where: { slug: 'progress-test-subject' },
    update: { 
      is_published: true,
      description: 'Test Subject Description'
    },
    create: {
      title: 'Progress Test Subject',
      slug: 'progress-test-subject',
      description: 'Test Subject Description',
      is_published: true,
    },
  });

  // 1 section inside that subject
  const section = await prisma.section.upsert({
    where: {
      subject_id_order_index: {
        subject_id: subject.id,
        order_index: 1,
      },
    },
    update: { title: 'Progress Test Section' },
    create: {
      subject_id: subject.id,
      title: 'Progress Test Section',
      order_index: 1,
    },
  });

  // 2 videos with real youtube_url values
  const video1 = await prisma.video.upsert({
    where: {
      section_id_order_index: {
        section_id: section.id,
        order_index: 1,
      },
    },
    update: { youtube_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
    create: {
      section_id: section.id,
      title: 'PV1',
      description: 'Test Video 1',
      youtube_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      order_index: 1,
      duration_seconds: 212,
    },
  });

  const video2 = await prisma.video.upsert({
    where: {
      section_id_order_index: {
        section_id: section.id,
        order_index: 2,
      },
    },
    update: { youtube_url: 'https://www.youtube.com/watch?v=9bZkp7q19f0' },
    create: {
      section_id: section.id,
      title: 'PV2',
      description: 'Test Video 2',
      youtube_url: 'https://www.youtube.com/watch?v=9bZkp7q19f0',
      order_index: 2,
      duration_seconds: 288,
    },
  });

  // 1 enrollment linking test user to the subject
  await prisma.enrollment.upsert({
    where: {
      user_id_subject_id: {
        user_id: user.id,
        subject_id: subject.id,
      },
    },
    update: {},
    create: {
      user_id: user.id,
      subject_id: subject.id,
    },
  });

  // initial video_progress record for PV1
  await prisma.videoProgress.upsert({
    where: { user_id_video_id: { user_id: user.id, video_id: video1.id } },
    update: {},
    create: {
      user_id: user.id,
      video_id: video1.id,
      last_position_seconds: 0,
      is_completed: true,
      completed_at: new Date(),
    },
  });

  console.log('Seed executed successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

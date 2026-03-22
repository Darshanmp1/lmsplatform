import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const subjects = await prisma.subject.findMany({ select: { id: true, title: true, is_published: true } });
  const videoCount = await prisma.video.count();
  console.log('--- Subjects in DB ---');
  subjects.forEach(s => console.log(`[${s.is_published ? 'Published' : 'Draft'}] ID: ${s.id} | Title: ${s.title}`));
  console.log('----------------------');
  console.log(`Total Videos: ${videoCount}`);
}

main().finally(() => prisma.$disconnect());

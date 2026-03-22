import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log('Starting thumbnail backfill...');
  
  const subjects = await prisma.subject.findMany({
    include: {
      sections: {
        orderBy: { order_index: 'asc' },
        include: {
          videos: {
            orderBy: { order_index: 'asc' },
            take: 1
          }
        }
      }
    }
  });

  console.log(`Checking ${subjects.length} subjects...`);

  for (const subject of subjects) {
    if (subject.thumbnail_url) {
        console.log(`Skipping "${subject.title}" (already has thumbnail).`);
        continue;
    }

    // Find the very first video across all sections
    let firstVideo = null;
    const sortedSections = [...subject.sections].sort((a,b) => a.order_index - b.order_index);
    for (const section of sortedSections) {
        if (section.videos.length > 0) {
            firstVideo = section.videos[0];
            break;
        }
    }

    if (firstVideo) {
      const url = firstVideo.youtube_url;
      let videoId = '';
      if (url.includes('watch?v=')) {
        videoId = url.split('watch?v=')[1].split('&')[0];
      } else if (url.includes('youtu.be/')) {
        videoId = url.split('youtu.be/')[1].split('?')[0];
      } else if (url.includes('embed/')) {
        videoId = url.split('embed/')[1].split('?')[0];
      } else if (/^[a-zA-Z0-9_-]{11}$/.test(url)) {
        videoId = url;
      }

      if (videoId) {
        const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
        await prisma.subject.update({
          where: { id: subject.id },
          data: { thumbnail_url: thumbnailUrl }
        });
        console.log(`Updated "${subject.title}" with thumbnail: ${thumbnailUrl}`);
      } else {
        console.log(`Could not extract videoId from URL "${url}" for subject "${subject.title}"`);
      }
    } else {
      console.log(`No videos found for subject "${subject.title}".`);
    }
  }

  console.log('Backfill finished.');
}

main()
  .catch((e) => {
    console.error('Error during backfill:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

import ytpl from 'ytpl';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function main() {
  const playlistUrl = process.argv[2];
  if (!playlistUrl) {
    console.error('Usage: npx ts-node scripts/importPlaylist.ts <playlist-url>');
    process.exit(1);
  }

  console.log('Fetching playlist...');
  const playlist = await ytpl(playlistUrl, { limit: Infinity });
  console.log(`Found ${playlist.items.length} videos: "${playlist.title}"`);

  const slug = slugify(playlist.title);

  // Create subject
  const subject = await prisma.subject.upsert({
    where: { slug },
    update: { title: playlist.title, is_published: true },
    create: {
      title: playlist.title,
      slug,
      description: `Imported from YouTube playlist: ${playlist.title}`,
      is_published: true,
    },
  });
  console.log(`Subject created/updated: ${subject.title} (id: ${subject.id})`);

  // Create section
  const section = await prisma.section.upsert({
    where: { subject_id_order_index: { subject_id: subject.id, order_index: 0 } },
    update: { title: playlist.title },
    create: {
      subject_id: subject.id,
      title: playlist.title,
      order_index: 0,
    },
  });
  console.log(`Section created/updated: ${section.title} (id: ${section.id})`);

  // Insert videos
  console.log('Inserting videos...');
  for (let i = 0; i < playlist.items.length; i++) {
    const item = playlist.items[i];
    await prisma.video.upsert({
      where: { section_id_order_index: { section_id: section.id, order_index: i } },
      update: {
        title: item.title,
        youtube_url: item.url,
        duration_seconds: item.durationSec ?? null,
      },
      create: {
        section_id: section.id,
        title: item.title,
        youtube_url: item.url,
        order_index: i,
        duration_seconds: item.durationSec ?? null,
      },
    });
    process.stdout.write(`\r  [${i + 1}/${playlist.items.length}] ${item.title.slice(0, 60)}`);
  }

  // Set subject thumbnail from first video
  if (playlist.items.length > 0) {
    const firstVideo = playlist.items[0];
    const videoId = firstVideo.id;
    const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
    
    await prisma.subject.update({
      where: { id: subject.id },
      data: { thumbnail_url: thumbnailUrl }
    });
    console.log(`\n\nThumbnail set: ${thumbnailUrl}`);
  }

  console.log(
    `\n\nDone! Course "${playlist.title}" imported with ${playlist.items.length} videos.`
  );
  console.log(`Subject ID: ${subject.id} | Slug: ${slug}`);
}

main()
  .catch((e) => {
    console.error('\nError during import:', e.message || e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

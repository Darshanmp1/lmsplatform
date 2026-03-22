import request from 'supertest';
import app from '../src/app';
import prisma from '../src/config/db';

describe('Videos API', () => {
  let testSubject: any;
  let testSection: any;
  let testVideos: any[];
  let testUser: any;
  let accessToken: string;

  beforeAll(async () => {
    testSubject = await prisma.subject.create({
      data: {
        title: 'Video Test Subject',
        slug: `video-test-subject-${Date.now()}`,
        description: 'Testing videos',
        is_published: true,
      },
    });

    testSection = await prisma.section.create({
      data: {
        subject_id: testSubject.id,
        title: 'Video Test Section',
        order_index: 0,
      },
    });

    testVideos = await Promise.all([
      prisma.video.create({
        data: {
          section_id: testSection.id,
          title: 'V1',
          youtube_url: 'https://youtube.com/watch?v=v1',
          order_index: 0,
          duration_seconds: 600,
        },
      }),
      prisma.video.create({
        data: {
          section_id: testSection.id,
          title: 'V2',
          youtube_url: 'https://youtube.com/watch?v=v2',
          order_index: 1,
          duration_seconds: 300,
        },
      }),
      prisma.video.create({
        data: {
          section_id: testSection.id,
          title: 'V3',
          youtube_url: 'https://youtube.com/watch?v=v3',
          order_index: 2,
          duration_seconds: 450,
        },
      }),
    ]);

    const email = `video_test_${Date.now()}@example.com`;
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email, password: 'TestPass123!', name: 'Video Tester' });

    testUser = res.body.user;
    accessToken = res.body.accessToken;
  });

  afterAll(async () => {
    try {
      await prisma.videoProgress.deleteMany({ where: { user_id: testUser.id } });
      await prisma.enrollment.deleteMany({ where: { user_id: testUser.id } });
      await prisma.video.deleteMany({ where: { section_id: testSection.id } });
      await prisma.section.deleteMany({ where: { subject_id: testSubject.id } });
      await prisma.refreshToken.deleteMany({ where: { user_id: testUser.id } });
      await prisma.user.delete({ where: { id: testUser.id } });
      await prisma.subject.delete({ where: { id: testSubject.id } });
    } catch (e) {
      // Ignore
    }
    await prisma.$disconnect();
  });

  describe('GET /api/videos/:videoId', () => {
    it('should return video meta with prev/next', async () => {
      const res = await request(app)
        .get(`/api/videos/${testVideos[1].id}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.title).toBe('V2');
      expect(res.body.prev_video_id).toBe(testVideos[0].id);
      expect(res.body.next_video_id).toBe(testVideos[2].id);
    });

    it('should have null prev_video_id for first video', async () => {
      const res = await request(app)
        .get(`/api/videos/${testVideos[0].id}`)
        .expect(200);

      expect(res.body.prev_video_id).toBeNull();
    });

    it('should have null next_video_id for last video', async () => {
      const res = await request(app)
        .get(`/api/videos/${testVideos[2].id}`)
        .expect(200);

      expect(res.body.next_video_id).toBeNull();
    });

    it('should show locked status for second video when first not completed', async () => {
      const res = await request(app)
        .get(`/api/videos/${testVideos[1].id}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.locked).toBe(true);
    });

    it('should show first video as unlocked', async () => {
      const res = await request(app)
        .get(`/api/videos/${testVideos[0].id}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.locked).toBe(false);
    });

    it('should return 404 for non-existent video', async () => {
      await request(app)
        .get('/api/videos/99999')
        .expect(404);
    });
  });
});

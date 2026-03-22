import request from 'supertest';
import app from '../src/app';
import prisma from '../src/config/db';

describe('Progress API', () => {
  let testSubject: any;
  let testSection: any;
  let testVideos: any[];
  let testUser: any;
  let accessToken: string;

  beforeAll(async () => {
    testSubject = await prisma.subject.create({
      data: {
        title: 'Progress Test Subject',
        slug: `progress-test-subject-${Date.now()}`,
        description: 'Testing progress',
        is_published: true,
      },
    });

    testSection = await prisma.section.create({
      data: {
        subject_id: testSubject.id,
        title: 'Progress Test Section',
        order_index: 0,
      },
    });

    testVideos = await Promise.all([
      prisma.video.create({
        data: {
          section_id: testSection.id,
          title: 'PV1',
          youtube_url: 'https://youtube.com/watch?v=pv1',
          order_index: 0,
          duration_seconds: 600,
        },
      }),
      prisma.video.create({
        data: {
          section_id: testSection.id,
          title: 'PV2',
          youtube_url: 'https://youtube.com/watch?v=pv2',
          order_index: 1,
          duration_seconds: 300,
        },
      }),
    ]);

    const email = `progress_test_${Date.now()}@example.com`;
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email, password: 'TestPass123!', name: 'Progress Tester' });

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

  describe('POST /api/progress/videos/:videoId', () => {
    it('should upsert video progress', async () => {
      const res = await request(app)
        .post(`/api/progress/videos/${testVideos[0].id}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ last_position_seconds: 120, is_completed: false })
        .expect(200);

      expect(res.body.last_position_seconds).toBe(120);
      expect(res.body.is_completed).toBe(false);
    });

    it('should cap position to duration_seconds', async () => {
      const res = await request(app)
        .post(`/api/progress/videos/${testVideos[0].id}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ last_position_seconds: 9999, is_completed: false })
        .expect(200);

      expect(res.body.last_position_seconds).toBe(600);
    });

    it('should cap negative position to 0', async () => {
      const res = await request(app)
        .post(`/api/progress/videos/${testVideos[0].id}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ last_position_seconds: -50, is_completed: false })
        .expect(200);

      expect(res.body.last_position_seconds).toBe(0);
    });

    it('should handle completion', async () => {
      const res = await request(app)
        .post(`/api/progress/videos/${testVideos[0].id}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ last_position_seconds: 600, is_completed: true })
        .expect(200);

      expect(res.body.is_completed).toBe(true);
      expect(res.body.completed_at).toBeDefined();
    });

    it('should require auth', async () => {
      await request(app)
        .post(`/api/progress/videos/${testVideos[0].id}`)
        .send({ last_position_seconds: 100, is_completed: false })
        .expect(401);
    });

    it('should return 404 for non-existent video', async () => {
      await request(app)
        .post('/api/progress/videos/99999')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ last_position_seconds: 100, is_completed: false })
        .expect(404);
    });
  });

  describe('GET /api/progress/videos/:videoId', () => {
    it('should return video progress', async () => {
      const res = await request(app)
        .get(`/api/progress/videos/${testVideos[0].id}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.is_completed).toBe(true);
    });

    it('should return default for unwatched video', async () => {
      const res = await request(app)
        .get(`/api/progress/videos/${testVideos[1].id}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.last_position_seconds).toBe(0);
      expect(res.body.is_completed).toBe(false);
    });
  });

  describe('GET /api/progress/subjects/:subjectId', () => {
    it('should return subject progress', async () => {
      const res = await request(app)
        .get(`/api/progress/subjects/${testSubject.id}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.total).toBe(2);
      expect(res.body.completed).toBe(1);
      expect(res.body.percent).toBe(50);
    });

    it('should return 404 for non-existent subject', async () => {
      await request(app)
        .get('/api/progress/subjects/99999')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(404);
    });
  });
});

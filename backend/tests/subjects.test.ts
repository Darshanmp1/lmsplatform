import request from 'supertest';
import app from '../src/app';
import prisma from '../src/config/db';

describe('Subjects API', () => {
  let testSubject: any;
  let testSection: any;
  let testVideos: any[];
  let testUser: any;
  let accessToken: string;

  beforeAll(async () => {
    // Create test data
    testSubject = await prisma.subject.create({
      data: {
        title: 'Test Subject',
        slug: `test-subject-${Date.now()}`,
        description: 'A test subject description',
        is_published: true,
      },
    });

    testSection = await prisma.section.create({
      data: {
        subject_id: testSubject.id,
        title: 'Test Section 1',
        order_index: 0,
      },
    });

    testVideos = await Promise.all([
      prisma.video.create({
        data: {
          section_id: testSection.id,
          title: 'Video 1',
          youtube_url: 'https://youtube.com/watch?v=test1',
          order_index: 0,
          duration_seconds: 600,
        },
      }),
      prisma.video.create({
        data: {
          section_id: testSection.id,
          title: 'Video 2',
          youtube_url: 'https://youtube.com/watch?v=test2',
          order_index: 1,
          duration_seconds: 300,
        },
      }),
    ]);

    // Create test user and get token
    const email = `subject_test_${Date.now()}@example.com`;
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email, password: 'TestPass123!', name: 'Subject Tester' });

    testUser = res.body.user;
    accessToken = res.body.accessToken;
  });

  afterAll(async () => {
    // Cleanup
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

  describe('GET /api/subjects', () => {
    it('should return paginated list of published subjects', async () => {
      const res = await request(app)
        .get('/api/subjects')
        .expect(200);

      expect(res.body.subjects).toBeDefined();
      expect(Array.isArray(res.body.subjects)).toBe(true);
      expect(res.body.total).toBeGreaterThanOrEqual(1);
      expect(res.body.page).toBe(1);
    });

    it('should support pagination', async () => {
      const res = await request(app)
        .get('/api/subjects?page=1&limit=1')
        .expect(200);

      expect(res.body.subjects.length).toBeLessThanOrEqual(1);
    });
  });

  describe('GET /api/subjects/:subjectId', () => {
    it('should return subject metadata', async () => {
      const res = await request(app)
        .get(`/api/subjects/${testSubject.id}`)
        .expect(200);

      expect(res.body.title).toBe('Test Subject');
      expect(res.body.is_published).toBe(true);
    });

    it('should return 404 for non-existent subject', async () => {
      await request(app)
        .get('/api/subjects/99999')
        .expect(404);
    });
  });

  describe('GET /api/subjects/:subjectId/tree', () => {
    it('should return tree with sections and videos', async () => {
      const res = await request(app)
        .get(`/api/subjects/${testSubject.id}/tree`)
        .expect(200);

      expect(res.body.sections).toBeDefined();
      expect(res.body.sections.length).toBeGreaterThanOrEqual(1);
      expect(res.body.sections[0].videos.length).toBeGreaterThanOrEqual(1);
    });

    it('should include locked flags', async () => {
      const res = await request(app)
        .get(`/api/subjects/${testSubject.id}/tree`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      const videos = res.body.sections[0].videos;
      // First video should be unlocked
      expect(videos[0].locked).toBe(false);
      // Second video should be locked if first not completed
      expect(videos[1].locked).toBe(true);
    });
  });

  describe('GET /api/subjects/:subjectId/first-video', () => {
    it('should return first video ID', async () => {
      const res = await request(app)
        .get(`/api/subjects/${testSubject.id}/first-video`)
        .expect(200);

      expect(res.body.videoId).toBe(testVideos[0].id);
    });
  });
});

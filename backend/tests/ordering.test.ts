import { flattenVideos, getAdjacentVideos, isVideoUnlocked, getFirstUnlockedVideo, FlatVideo } from '../src/utils/ordering';

// Mock data factories
function createSection(id: number, subjectId: number, orderIndex: number, videos: any[] = []) {
  return {
    id,
    subject_id: subjectId,
    title: `Section ${id}`,
    order_index: orderIndex,
    created_at: new Date(),
    updated_at: new Date(),
    videos,
  };
}

function createVideo(id: number, sectionId: number, orderIndex: number) {
  return {
    id,
    section_id: sectionId,
    title: `Video ${id}`,
    description: null,
    youtube_url: `https://youtube.com/watch?v=test${id}`,
    order_index: orderIndex,
    duration_seconds: 300,
    created_at: new Date(),
    updated_at: new Date(),
  };
}

describe('Ordering Utilities', () => {
  describe('flattenVideos', () => {
    it('should flatten videos across sections in correct order', () => {
      const sections = [
        createSection(1, 1, 0, [createVideo(1, 1, 0), createVideo(2, 1, 1)]),
        createSection(2, 1, 1, [createVideo(3, 2, 0), createVideo(4, 2, 1)]),
      ];

      const flat = flattenVideos(sections);
      expect(flat).toHaveLength(4);
      expect(flat.map((v) => v.videoId)).toEqual([1, 2, 3, 4]);
      expect(flat.map((v) => v.globalIndex)).toEqual([0, 1, 2, 3]);
    });

    it('should handle sections out of order', () => {
      const sections = [
        createSection(2, 1, 1, [createVideo(3, 2, 0)]),
        createSection(1, 1, 0, [createVideo(1, 1, 0), createVideo(2, 1, 1)]),
      ];

      const flat = flattenVideos(sections);
      expect(flat.map((v) => v.videoId)).toEqual([1, 2, 3]);
    });

    it('should handle empty sections', () => {
      const sections = [
        createSection(1, 1, 0, []),
        createSection(2, 1, 1, [createVideo(1, 2, 0)]),
      ];

      const flat = flattenVideos(sections);
      expect(flat).toHaveLength(1);
      expect(flat[0].videoId).toBe(1);
    });

    it('should handle no sections', () => {
      const flat = flattenVideos([]);
      expect(flat).toHaveLength(0);
    });
  });

  describe('getAdjacentVideos', () => {
    const flatVideos: FlatVideo[] = [
      { videoId: 1, sectionId: 1, globalIndex: 0, orderIndex: 0, sectionOrderIndex: 0 },
      { videoId: 2, sectionId: 1, globalIndex: 1, orderIndex: 1, sectionOrderIndex: 0 },
      { videoId: 3, sectionId: 2, globalIndex: 2, orderIndex: 0, sectionOrderIndex: 1 },
    ];

    it('should return correct adjacent videos for middle video', () => {
      const result = getAdjacentVideos(flatVideos, 2);
      expect(result.prevVideoId).toBe(1);
      expect(result.nextVideoId).toBe(3);
    });

    it('should return null prevVideoId for first video', () => {
      const result = getAdjacentVideos(flatVideos, 1);
      expect(result.prevVideoId).toBeNull();
      expect(result.nextVideoId).toBe(2);
    });

    it('should return null nextVideoId for last video', () => {
      const result = getAdjacentVideos(flatVideos, 3);
      expect(result.prevVideoId).toBe(2);
      expect(result.nextVideoId).toBeNull();
    });

    it('should return nulls for non-existent video', () => {
      const result = getAdjacentVideos(flatVideos, 999);
      expect(result.prevVideoId).toBeNull();
      expect(result.nextVideoId).toBeNull();
    });
  });

  describe('isVideoUnlocked', () => {
    const flatVideos: FlatVideo[] = [
      { videoId: 1, sectionId: 1, globalIndex: 0, orderIndex: 0, sectionOrderIndex: 0 },
      { videoId: 2, sectionId: 1, globalIndex: 1, orderIndex: 1, sectionOrderIndex: 0 },
      { videoId: 3, sectionId: 2, globalIndex: 2, orderIndex: 0, sectionOrderIndex: 1 },
    ];

    it('should always unlock first video', () => {
      const result = isVideoUnlocked(flatVideos, 1, new Set());
      expect(result.unlocked).toBe(true);
    });

    it('should lock second video if first not completed', () => {
      const result = isVideoUnlocked(flatVideos, 2, new Set());
      expect(result.unlocked).toBe(false);
      expect(result.reason).toContain('must be completed first');
    });

    it('should unlock second video if first completed', () => {
      const result = isVideoUnlocked(flatVideos, 2, new Set([1]));
      expect(result.unlocked).toBe(true);
    });

    it('should unlock third video if second completed', () => {
      const result = isVideoUnlocked(flatVideos, 3, new Set([1, 2]));
      expect(result.unlocked).toBe(true);
    });

    it('should lock third video if only first completed', () => {
      const result = isVideoUnlocked(flatVideos, 3, new Set([1]));
      expect(result.unlocked).toBe(false);
    });
  });

  describe('getFirstUnlockedVideo', () => {
    const flatVideos: FlatVideo[] = [
      { videoId: 1, sectionId: 1, globalIndex: 0, orderIndex: 0, sectionOrderIndex: 0 },
      { videoId: 2, sectionId: 1, globalIndex: 1, orderIndex: 1, sectionOrderIndex: 0 },
      { videoId: 3, sectionId: 2, globalIndex: 2, orderIndex: 0, sectionOrderIndex: 1 },
    ];

    it('should return first video if none completed', () => {
      const result = getFirstUnlockedVideo(flatVideos, new Set());
      expect(result).toBe(1);
    });

    it('should return second video if first completed', () => {
      const result = getFirstUnlockedVideo(flatVideos, new Set([1]));
      expect(result).toBe(2);
    });

    it('should return last video if all completed', () => {
      const result = getFirstUnlockedVideo(flatVideos, new Set([1, 2, 3]));
      expect(result).toBe(3);
    });

    it('should return null for empty list', () => {
      const result = getFirstUnlockedVideo([], new Set());
      expect(result).toBeNull();
    });
  });
});

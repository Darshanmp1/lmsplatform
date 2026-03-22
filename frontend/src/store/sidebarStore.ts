import { create } from 'zustand';

interface SidebarVideo {
  id: number;
  title: string;
  duration_seconds: number | null;
  order_index: number;
  is_completed: boolean;
  locked: boolean;
}

interface SidebarSection {
  id: number;
  title: string;
  order_index: number;
  videos: SidebarVideo[];
}

interface SidebarState {
  sections: SidebarSection[];
  subjectTitle: string;
  isLoading: boolean;
  setSections: (sections: SidebarSection[], title: string) => void;
  setLoading: (loading: boolean) => void;
  markVideoCompleted: (videoId: number) => void;
  unlockNextVideo: (videoId: number) => void;
}

export const useSidebarStore = create<SidebarState>((set) => ({
  sections: [],
  subjectTitle: '',
  isLoading: false,

  setSections: (sections, title) => set({ sections, subjectTitle: title, isLoading: false }),
  setLoading: (loading) => set({ isLoading: loading }),

  markVideoCompleted: (videoId) =>
    set((state) => ({
      sections: state.sections.map((section) => ({
        ...section,
        videos: section.videos.map((v) =>
          v.id === videoId ? { ...v, is_completed: true } : v
        ),
      })),
    })),

  unlockNextVideo: (videoId) =>
    set((state) => {
      const allVideos = state.sections.flatMap((s) => s.videos);
      const idx = allVideos.findIndex((v) => v.id === videoId);
      const nextId = idx >= 0 && idx < allVideos.length - 1 ? allVideos[idx + 1].id : null;
      if (!nextId) return state;
      return {
        sections: state.sections.map((section) => ({
          ...section,
          videos: section.videos.map((v) =>
            v.id === nextId ? { ...v, locked: false } : v
          ),
        })),
      };
    }),
}));

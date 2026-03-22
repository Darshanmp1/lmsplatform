import { create } from 'zustand';

interface VideoState {
  currentVideoId: number | null;
  isPlaying: boolean;
  currentPosition: number;
  setCurrentVideo: (id: number) => void;
  setPlaying: (playing: boolean) => void;
  setPosition: (position: number) => void;
  reset: () => void;
}

export const useVideoStore = create<VideoState>((set) => ({
  currentVideoId: null,
  isPlaying: false,
  currentPosition: 0,

  setCurrentVideo: (id) => set({ currentVideoId: id, currentPosition: 0 }),
  setPlaying: (playing) => set({ isPlaying: playing }),
  setPosition: (position) => set({ currentPosition: position }),
  reset: () => set({ currentVideoId: null, isPlaying: false, currentPosition: 0 }),
}));

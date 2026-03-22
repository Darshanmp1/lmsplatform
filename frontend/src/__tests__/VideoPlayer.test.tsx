import React from 'react';
import { render, screen } from '@testing-library/react';

// Mock react-youtube
jest.mock('react-youtube', () => {
  return {
    __esModule: true,
    default: function MockYouTube(props: any) {
      return React.createElement('div', {
        'data-testid': 'youtube-player',
        'data-video-id': props.videoId,
      }, 'YouTube Player Mock');
    },
  };
});

// Mock progress lib
jest.mock('@/lib/progress', () => ({
  sendProgressDebounced: jest.fn(),
  resetProgressTracker: jest.fn(),
}));

import VideoPlayer from '@/components/Video/VideoPlayer';

describe('VideoPlayer', () => {
  it('renders YouTube player with correct video ID', () => {
    render(
      <VideoPlayer
        youtubeUrl="https://youtube.com/watch?v=dQw4w9WgXcQ"
        videoId={1}
        startAt={0}
      />
    );
    const player = screen.getByTestId('youtube-player');
    expect(player).toBeDefined();
    expect(player.getAttribute('data-video-id')).toBe('dQw4w9WgXcQ');
  });

  it('renders with different YouTube URL formats', () => {
    render(
      <VideoPlayer
        youtubeUrl="https://youtu.be/abc12345678"
        videoId={2}
      />
    );
    const player = screen.getByTestId('youtube-player');
    expect(player.getAttribute('data-video-id')).toBe('abc12345678');
  });

  it('accepts onComplete callback', () => {
    const onComplete = jest.fn();
    render(
      <VideoPlayer
        youtubeUrl="https://youtube.com/watch?v=testvideoid"
        videoId={3}
        onComplete={onComplete}
      />
    );
    expect(screen.getByTestId('youtube-player')).toBeDefined();
  });
});

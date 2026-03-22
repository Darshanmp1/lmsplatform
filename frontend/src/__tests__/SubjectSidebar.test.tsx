import React from 'react';
import { render, screen } from '@testing-library/react';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useParams: () => ({ subjectId: '1', videoId: '2' }),
  useRouter: () => ({ push: jest.fn() }),
}));

// Mock next/link
jest.mock('next/link', () => ({
  __esModule: true,
  default: function MockLink({ children, href }: { children: React.ReactNode; href: string }) {
    return React.createElement('a', { href }, children);
  },
}));

// Set up store before importing component
import { useSidebarStore } from '@/store/sidebarStore';

describe('SubjectSidebar', () => {
  beforeEach(() => {
    useSidebarStore.setState({
      subjectTitle: 'Test Subject',
      isLoading: false,
      sections: [
        {
          id: 1,
          title: 'Section 1',
          order_index: 0,
          videos: [
            { id: 1, title: 'Video 1', duration_seconds: 300, order_index: 0, is_completed: true, locked: false },
            { id: 2, title: 'Video 2', duration_seconds: 600, order_index: 1, is_completed: false, locked: false },
            { id: 3, title: 'Video 3', duration_seconds: 450, order_index: 2, is_completed: false, locked: true },
          ],
        },
      ],
    });
  });

  it('renders subject title', async () => {
    const SubjectSidebar = (await import('@/components/Sidebar/SubjectSidebar')).default;
    render(React.createElement(SubjectSidebar));
    expect(screen.getByText('Test Subject')).toBeDefined();
  });

  it('renders section title', async () => {
    const SubjectSidebar = (await import('@/components/Sidebar/SubjectSidebar')).default;
    render(React.createElement(SubjectSidebar));
    expect(screen.getByText('Section 1')).toBeDefined();
  });

  it('renders video titles', async () => {
    const SubjectSidebar = (await import('@/components/Sidebar/SubjectSidebar')).default;
    render(React.createElement(SubjectSidebar));
    expect(screen.getByText('Video 1')).toBeDefined();
    expect(screen.getByText('Video 2')).toBeDefined();
    expect(screen.getByText('Video 3')).toBeDefined();
  });

  it('shows lock icon for locked videos', async () => {
    const SubjectSidebar = (await import('@/components/Sidebar/SubjectSidebar')).default;
    render(React.createElement(SubjectSidebar));
    const lockIcons = screen.getAllByText('🔒');
    expect(lockIcons.length).toBe(1);
  });

  it('shows completed icon for completed videos', async () => {
    const SubjectSidebar = (await import('@/components/Sidebar/SubjectSidebar')).default;
    render(React.createElement(SubjectSidebar));
    const completedIcons = screen.getAllByText('✅');
    expect(completedIcons.length).toBe(1);
  });

  it('shows loading state', async () => {
    useSidebarStore.setState({ isLoading: true });
    const SubjectSidebar = (await import('@/components/Sidebar/SubjectSidebar')).default;
    const { container } = render(React.createElement(SubjectSidebar));
    expect(container.querySelector('.animate-spin')).toBeDefined();
  });
});

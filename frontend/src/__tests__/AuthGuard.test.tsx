import React from 'react';
import { render, screen } from '@testing-library/react';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

import { useAuthStore } from '@/store/authStore';

describe('AuthGuard', () => {
  beforeEach(() => {
    mockPush.mockClear();
    // Clear localStorage
    if (typeof window !== 'undefined') {
      localStorage.clear();
    }
  });

  it('redirects unauthenticated users to login', async () => {
    useAuthStore.setState({
      user: null,
      accessToken: null,
      isAuthenticated: false,
    });

    const AuthGuard = (await import('@/components/Auth/AuthGuard')).default;
    render(
      React.createElement(AuthGuard, null,
        React.createElement('div', null, 'Protected Content')
      )
    );

    // Wait for useEffect to fire
    await new Promise((r) => setTimeout(r, 100));
    expect(mockPush).toHaveBeenCalledWith('/auth/login');
  });

  it('renders children for authenticated users', async () => {
    useAuthStore.setState({
      user: { id: 1, email: 'test@test.com', name: 'Test' },
      accessToken: 'test-token',
      isAuthenticated: true,
    });

    const AuthGuard = (await import('@/components/Auth/AuthGuard')).default;
    render(
      React.createElement(AuthGuard, null,
        React.createElement('div', null, 'Protected Content')
      )
    );

    await new Promise((r) => setTimeout(r, 100));
    expect(screen.getByText('Protected Content')).toBeDefined();
  });
});

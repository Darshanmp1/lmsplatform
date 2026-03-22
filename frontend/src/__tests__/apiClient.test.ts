import axios from 'axios';

// Mock axios
jest.mock('axios', () => {
  const mockInstance = {
    get: jest.fn(),
    post: jest.fn(),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  };
  return {
    __esModule: true,
    default: {
      create: jest.fn(() => mockInstance),
      post: jest.fn(),
    },
  };
});

describe('apiClient', () => {
  it('creates axios instance with correct config', () => {
    // Re-import to trigger module execution
    jest.isolateModules(() => {
      require('@/lib/apiClient');
    });
    expect(axios.create).toHaveBeenCalledWith(
      expect.objectContaining({
        withCredentials: true,
        headers: { 'Content-Type': 'application/json' },
      })
    );
  });

  it('sets up request interceptor', () => {
    jest.isolateModules(() => {
      require('@/lib/apiClient');
    });
    const instance = (axios.create as jest.Mock).mock.results[0]?.value;
    if (instance) {
      expect(instance.interceptors.request.use).toHaveBeenCalled();
    }
  });

  it('sets up response interceptor', () => {
    jest.isolateModules(() => {
      require('@/lib/apiClient');
    });
    const instance = (axios.create as jest.Mock).mock.results[0]?.value;
    if (instance) {
      expect(instance.interceptors.response.use).toHaveBeenCalled();
    }
  });

  it('uses correct base URL from config', () => {
    jest.isolateModules(() => {
      require('@/lib/apiClient');
    });
    expect(axios.create).toHaveBeenCalledWith(
      expect.objectContaining({
        baseURL: expect.any(String),
      })
    );
  });
});

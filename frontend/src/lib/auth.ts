import apiClient from './apiClient';

export interface User {
  id: number;
  email: string;
  name: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export async function registerUser(email: string, password: string, name: string): Promise<AuthResponse> {
  const { data } = await apiClient.post('/api/auth/register', { email, password, name });
  return data;
}

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  const { data } = await apiClient.post('/api/auth/login', { email, password });
  return data;
}

export async function refreshToken(): Promise<AuthResponse> {
  const { data } = await apiClient.post('/api/auth/refresh');
  return data;
}

export async function logoutUser(): Promise<void> {
  await apiClient.post('/api/auth/logout');
}

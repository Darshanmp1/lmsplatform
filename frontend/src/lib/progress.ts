import apiClient from './apiClient';

let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let lastSentPosition = -1;

export function sendProgressDebounced(videoId: number, position: number, isCompleted: boolean) {
  if (Math.abs(position - lastSentPosition) < 2 && !isCompleted) return;

  if (debounceTimer) clearTimeout(debounceTimer);

  debounceTimer = setTimeout(async () => {
    try {
      await apiClient.post(`/api/progress/videos/${videoId}`, {
        last_position_seconds: Math.floor(position),
        is_completed: isCompleted,
      });
      lastSentPosition = position;
    } catch (err) {
      console.error('Failed to send progress', err);
    }
  }, isCompleted ? 0 : 5000);
}

export function resetProgressTracker() {
  lastSentPosition = -1;
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
}

export async function getVideoProgress(videoId: number) {
  const { data } = await apiClient.get(`/api/progress/videos/${videoId}`);
  return data as { last_position_seconds: number; is_completed: boolean };
}

export async function getSubjectProgress(subjectId: number) {
  const { data } = await apiClient.get(`/api/progress/subjects/${subjectId}`);
  return data as { total: number; completed: number; percent: number; last_video_id: number | null };
}

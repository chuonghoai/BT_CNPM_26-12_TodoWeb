import axios, { AxiosError } from 'axios';
import type {
  CreateTaskPayload,
  Task,
  TaskFilter,
  TaskStats,
  UpdateTaskPayload,
} from '../types/task';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

interface ApiErrorBody {
  message?: string | string[];
  error?: string;
}

export function extractErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<ApiErrorBody>;
    if (!axiosErr.response) {
      return 'Không thể kết nối đến máy chủ Backend. Hãy kiểm tra NestJS API đã chạy ở cổng 3000 chưa.';
    }
    const msg = axiosErr.response.data?.message;
    if (Array.isArray(msg) && msg.length > 0) {
      return msg[0];
    }
    if (typeof msg === 'string' && msg.trim()) {
      return msg;
    }
    return `Yêu cầu thất bại (mã ${axiosErr.response.status}). Vui lòng thử lại.`;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return 'Đã xảy ra lỗi không xác định. Vui lòng thử lại.';
}

export async function fetchTasks(
  filter: TaskFilter = 'all',
  search = '',
): Promise<Task[]> {
  const params: Record<string, string> = {};
  if (filter !== 'all') {
    params.filter = filter;
  }
  if (search.trim()) {
    params.search = search.trim();
  }
  const { data } = await api.get<Task[]>('/tasks', { params });
  return data;
}

export async function fetchTaskStats(): Promise<TaskStats> {
  const { data } = await api.get<TaskStats>('/tasks/stats');
  return data;
}

export async function createTask(payload: CreateTaskPayload): Promise<Task> {
  const { data } = await api.post<Task>('/tasks', payload);
  return data;
}

export async function updateTask(
  id: string,
  payload: UpdateTaskPayload,
): Promise<Task> {
  const { data } = await api.patch<Task>(`/tasks/${id}`, payload);
  return data;
}

export async function toggleTaskCompletion(id: string): Promise<Task> {
  const { data } = await api.patch<Task>(`/tasks/${id}/toggle`);
  return data;
}

export async function deleteTask(
  id: string,
): Promise<{ deleted: true; id: string }> {
  const { data } = await api.delete<{ deleted: true; id: string }>(
    `/tasks/${id}`,
  );
  return data;
}

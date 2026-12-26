export type TaskPriority = 'Low' | 'Medium' | 'High';

export type TaskFilter = 'all' | 'completed' | 'incomplete' | 'high' | 'overdue';

export interface Task {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  updatedAt?: string;
  deadline: string;
  priority: TaskPriority;
  isCompleted: boolean;
}

export interface TaskStats {
  total: number;
  completed: number;
  incomplete: number;
  overdue: number;
  highPriority: number;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  deadline: string;
  priority: TaskPriority;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string;
  deadline?: string;
  priority?: TaskPriority;
  isCompleted?: boolean;
}

export const PRIORITY_OPTIONS: {
  value: TaskPriority;
  label: string;
}[] = [
  { value: 'Low', label: 'Thấp' },
  { value: 'Medium', label: 'Trung bình' },
  { value: 'High', label: 'Cao' },
];

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  Low: 'Thấp',
  Medium: 'Trung bình',
  High: 'Cao',
};

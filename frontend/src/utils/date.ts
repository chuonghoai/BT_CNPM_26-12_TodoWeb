import type { Task } from '../types/task';

const viDateTimeFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return viDateTimeFormatter.format(date).replace(',', '');
}

function pad2(num: number): string {
  return String(num).padStart(2, '0');
}

export function toDateTimeLocalValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  const hours = pad2(date.getHours());
  const minutes = pad2(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function fromDateTimeLocalValue(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error('Hạn hoàn thành không hợp lệ');
  }
  return date.toISOString();
}

export function getDefaultDeadlineLocal(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(17, 0, 0, 0);
  return toDateTimeLocalValue(tomorrow.toISOString());
}

export function isTaskOverdue(task: Task, nowMs: number = Date.now()): boolean {
  if (task.isCompleted) {
    return false;
  }
  const deadlineMs = new Date(task.deadline).getTime();
  if (Number.isNaN(deadlineMs)) {
    return false;
  }
  return deadlineMs < nowMs;
}

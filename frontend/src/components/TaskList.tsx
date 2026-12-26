import { Inbox, RefreshCw, WifiOff } from 'lucide-react';
import type { Task, TaskFilter } from '../types/task';
import { TaskItem } from './TaskItem';

interface TaskListProps {
  tasks: Task[];
  activeFilter: TaskFilter;
  searchQuery: string;
  isLoading: boolean;
  error: string;
  togglingId: string | null;
  onRetry: () => void;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onResetFilters: () => void;
}

const EMPTY_MESSAGES: Record<TaskFilter, { title: string; desc: string }> = {
  all: {
    title: 'Chưa có công việc nào',
    desc: 'Sử dụng biểu mẫu bên cạnh để tạo nhiệm vụ đầu tiên của bạn.',
  },
  incomplete: {
    title: 'Không có công việc chưa hoàn thành',
    desc: 'Tuyệt vời! Bạn đã xử lý xong toàn bộ các đầu việc hiện có.',
  },
  completed: {
    title: 'Chưa có công việc nào hoàn thành',
    desc: 'Đánh dấu hoàn thành các nhiệm vụ đã xong để theo dõi tại đây.',
  },
  high: {
    title: 'Không có công việc ưu tiên cao',
    desc: 'Hiện chưa có nhiệm vụ nào được gắn mức ưu tiên Cao.',
  },
  overdue: {
    title: 'Không có công việc quá hạn',
    desc: 'Mọi nhiệm vụ đều đang đúng tiến độ.',
  },
};

export function TaskList({
  tasks,
  activeFilter,
  searchQuery,
  isLoading,
  error,
  togglingId,
  onRetry,
  onToggle,
  onEdit,
  onDelete,
  onResetFilters,
}: TaskListProps) {
  if (isLoading) {
    return (
      <div className="state-box" aria-live="polite" aria-busy="true">
        {[1, 2, 3].map((item) => (
          <div key={item} className="skeleton-row">
            <span className="skeleton-circle" />
            <div className="skeleton-lines">
              <span className="skeleton-line is-title" />
              <span className="skeleton-line is-desc" />
              <span className="skeleton-line is-meta" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="empty-state is-error" role="alert">
        <div className="empty-icon is-danger" aria-hidden="true">
          <WifiOff size={24} />
        </div>
        <h3 className="empty-title">Không tải được danh sách công việc</h3>
        <p className="empty-desc">{error}</p>
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          <RefreshCw size={15} aria-hidden="true" />
          Thử lại
        </button>
      </div>
    );
  }

  if (tasks.length === 0) {
    const hasSearch = searchQuery.trim().length > 0;
    const msg = hasSearch
      ? {
          title: 'Không tìm thấy kết quả phù hợp',
          desc: `Không có công việc nào khớp với từ khóa "${searchQuery.trim()}".`,
        }
      : EMPTY_MESSAGES[activeFilter];

    return (
      <div className="empty-state">
        <div className="empty-icon" aria-hidden="true">
          <Inbox size={24} />
        </div>
        <h3 className="empty-title">{msg.title}</h3>
        <p className="empty-desc">{msg.desc}</p>
        {(hasSearch || activeFilter !== 'all') && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onResetFilters}
          >
            Xem tất cả công việc
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="task-list" role="list" aria-label="Danh sách công việc">
      {tasks.map((task) => (
        <div key={task.id} role="listitem">
          <TaskItem
            task={task}
            isToggling={togglingId === task.id}
            onToggle={onToggle}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </div>
      ))}
    </div>
  );
}

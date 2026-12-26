import {
  AlertTriangle,
  CalendarClock,
  Check,
  Clock,
  Pencil,
  Trash2,
} from 'lucide-react';
import { PRIORITY_LABELS, type Task } from '../types/task';
import { formatDateTime, isTaskOverdue } from '../utils/date';

interface TaskItemProps {
  task: Task;
  isToggling: boolean;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskItem({
  task,
  isToggling,
  onToggle,
  onEdit,
  onDelete,
}: TaskItemProps) {
  const overdue = isTaskOverdue(task);
  const priorityClass = `priority-${task.priority.toLowerCase()}`;

  return (
    <article
      className={`task-row ${task.isCompleted ? 'is-completed' : ''} ${overdue ? 'is-overdue' : ''}`}
    >
      <button
        type="button"
        className={`task-checkbox ${task.isCompleted ? 'is-checked' : ''}`}
        onClick={() => onToggle(task)}
        disabled={isToggling}
        aria-pressed={task.isCompleted}
        aria-label={
          task.isCompleted
            ? `Đánh dấu "${task.title}" là chưa hoàn thành`
            : `Đánh dấu "${task.title}" là đã hoàn thành`
        }
        title={
          task.isCompleted
            ? 'Chuyển sang chưa hoàn thành'
            : 'Đánh dấu hoàn thành'
        }
      >
        {task.isCompleted && <Check size={14} strokeWidth={3} aria-hidden="true" />}
      </button>

      <div className="task-body">
        <div className="task-title-line">
          <h3 className="task-title">{task.title}</h3>
          <div className="task-badges">
            <span className={`badge badge-priority ${priorityClass}`}>
              Ưu tiên: {PRIORITY_LABELS[task.priority]}
            </span>
            {overdue ? (
              <span className="badge badge-overdue">
                <AlertTriangle size={12} strokeWidth={2.3} aria-hidden="true" />
                Quá hạn
              </span>
            ) : (
              <span
                className={`badge ${task.isCompleted ? 'badge-done' : 'badge-pending'}`}
              >
                {task.isCompleted ? 'Hoàn thành' : 'Chưa hoàn thành'}
              </span>
            )}
          </div>
        </div>

        {task.description && (
          <p className="task-description">{task.description}</p>
        )}

        <div className="task-meta">
          <span className="meta-item" title="Ngày tạo">
            <Clock size={13} aria-hidden="true" />
            Tạo: {formatDateTime(task.createdAt)}
          </span>
          <span
            className={`meta-item ${overdue ? 'meta-overdue' : ''}`}
            title="Hạn hoàn thành"
          >
            <CalendarClock size={13} aria-hidden="true" />
            Hạn: {formatDateTime(task.deadline)}
          </span>
        </div>
      </div>

      <div className="task-actions">
        <button
          type="button"
          className="icon-action"
          onClick={() => onEdit(task)}
          aria-label={`Chỉnh sửa "${task.title}"`}
          title="Chỉnh sửa"
        >
          <Pencil size={15} aria-hidden="true" />
          <span className="action-text">Sửa</span>
        </button>
        <button
          type="button"
          className="icon-action is-danger"
          onClick={() => onDelete(task)}
          aria-label={`Xóa "${task.title}"`}
          title="Xóa"
        >
          <Trash2 size={15} aria-hidden="true" />
          <span className="action-text">Xóa</span>
        </button>
      </div>
    </article>
  );
}

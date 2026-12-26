import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Save, X } from 'lucide-react';
import { extractErrorMessage } from '../api/tasksApi';
import {
  PRIORITY_OPTIONS,
  type Task,
  type TaskPriority,
  type UpdateTaskPayload,
} from '../types/task';
import { fromDateTimeLocalValue, toDateTimeLocalValue } from '../utils/date';

interface EditTaskModalProps {
  task: Task | null;
  onClose: () => void;
  onSave: (id: string, payload: UpdateTaskPayload) => Promise<void>;
}

export function EditTaskModal({ task, onClose, onSave }: EditTaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!task) return;
    setTitle(task.title);
    setDescription(task.description ?? '');
    setDeadline(toDateTimeLocalValue(task.deadline));
    setPriority(task.priority);
    setError('');
  }, [task]);

  useEffect(() => {
    if (!task) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [task, submitting, onClose]);

  if (!task) return null;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Tên công việc không được để trống.');
      return;
    }
    if (!deadline) {
      setError('Vui lòng chọn hạn hoàn thành.');
      return;
    }

    let deadlineIso: string;
    try {
      deadlineIso = fromDateTimeLocalValue(deadline);
    } catch {
      setError('Định dạng hạn hoàn thành không hợp lệ.');
      return;
    }

    setSubmitting(true);
    try {
      await onSave(task.id, {
        title: trimmedTitle,
        description: description.trim(),
        deadline: deadlineIso,
        priority,
      });
      onClose();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-modal-title"
      >
        <div className="modal-header">
          <h2 id="edit-modal-title" className="modal-title">
            Cập nhật công việc
          </h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={submitting}
            aria-label="Đóng hộp thoại"
          >
            <X size={18} />
          </button>
        </div>

        <form className="task-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}

          <div className="field">
            <label htmlFor="edit-title" className="field-label">
              Tên công việc <span className="required">*</span>
            </label>
            <input
              id="edit-title"
              type="text"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
              disabled={submitting}
              autoFocus
              required
            />
          </div>

          <div className="field">
            <label htmlFor="edit-description" className="field-label">
              Mô tả chi tiết
            </label>
            <textarea
              id="edit-description"
              className="input textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              maxLength={2000}
              disabled={submitting}
            />
          </div>

          <div className="field">
            <label htmlFor="edit-deadline" className="field-label">
              Hạn hoàn thành <span className="required">*</span>
            </label>
            <input
              id="edit-deadline"
              type="datetime-local"
              className="input"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="field">
            <span className="field-label" id="edit-priority-label">
              Mức độ ưu tiên
            </span>
            <div
              className="priority-segmented"
              role="radiogroup"
              aria-labelledby="edit-priority-label"
            >
              {PRIORITY_OPTIONS.map((option) => {
                const selected = priority === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={submitting}
                    className={`segment-btn segment-${option.value.toLowerCase()} ${selected ? 'is-selected' : ''}`}
                    onClick={() => setPriority(option.value)}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="spin" aria-hidden="true" />
                  Đang lưu...
                </>
              ) : (
                <>
                  <Save size={16} aria-hidden="true" />
                  Lưu thay đổi
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

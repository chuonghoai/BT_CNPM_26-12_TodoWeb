import { useState, type FormEvent } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { extractErrorMessage } from '../api/tasksApi';
import {
  PRIORITY_OPTIONS,
  type CreateTaskPayload,
  type TaskPriority,
} from '../types/task';
import {
  fromDateTimeLocalValue,
  getDefaultDeadlineLocal,
} from '../utils/date';

interface TaskFormProps {
  onCreate: (payload: CreateTaskPayload) => Promise<void>;
}

export function TaskForm({ onCreate }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState(() => getDefaultDeadlineLocal());
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Vui lòng nhập tên công việc.');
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
      await onCreate({
        title: trimmedTitle,
        description: description.trim(),
        deadline: deadlineIso,
        priority,
      });
      setTitle('');
      setDescription('');
      setDeadline(getDefaultDeadlineLocal());
      setPriority('Medium');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <aside className="form-panel" aria-labelledby="add-task-heading">
      <div className="panel-header">
        <h2 id="add-task-heading" className="panel-title">
          Thêm công việc mới
        </h2>
        <p className="panel-subtitle">
          Ghi lại nhiệm vụ, đặt hạn và mức độ ưu tiên để dễ theo dõi.
        </p>
      </div>

      <form className="task-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}

        <div className="field">
          <label htmlFor="create-title" className="field-label">
            Tên công việc <span className="required">*</span>
          </label>
          <input
            id="create-title"
            type="text"
            className="input"
            placeholder="Ví dụ: Hoàn thiện báo cáo sprint 3"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            disabled={submitting}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="create-description" className="field-label">
            Mô tả chi tiết
          </label>
          <textarea
            id="create-description"
            className="input textarea"
            placeholder="Nội dung cần thực hiện, lưu ý hoặc liên kết tài liệu..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            maxLength={2000}
            disabled={submitting}
          />
        </div>

        <div className="field">
          <label htmlFor="create-deadline" className="field-label">
            Hạn hoàn thành <span className="required">*</span>
          </label>
          <input
            id="create-deadline"
            type="datetime-local"
            className="input"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            disabled={submitting}
            required
          />
        </div>

        <div className="field">
          <span className="field-label" id="create-priority-label">
            Mức độ ưu tiên
          </span>
          <div
            className="priority-segmented"
            role="radiogroup"
            aria-labelledby="create-priority-label"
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

        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <Loader2 size={17} className="spin" aria-hidden="true" />
              Đang lưu công việc...
            </>
          ) : (
            <>
              <Plus size={17} strokeWidth={2.4} aria-hidden="true" />
              Thêm công việc
            </>
          )}
        </button>
      </form>
    </aside>
  );
}

import { useEffect, useState } from 'react';
import { AlertTriangle, Loader2, Trash2 } from 'lucide-react';
import { extractErrorMessage } from '../api/tasksApi';
import type { Task } from '../types/task';

interface DeleteConfirmModalProps {
  task: Task | null;
  onClose: () => void;
  onConfirm: (id: string) => Promise<void>;
}

export function DeleteConfirmModal({
  task,
  onClose,
  onConfirm,
}: DeleteConfirmModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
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

  const handleConfirm = async () => {
    setError('');
    setSubmitting(true);
    try {
      await onConfirm(task.id);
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
        className="modal-dialog modal-sm"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        aria-describedby="delete-modal-desc"
      >
        <div className="delete-header">
          <span className="delete-icon-wrap" aria-hidden="true">
            <AlertTriangle size={22} />
          </span>
          <div>
            <h2 id="delete-modal-title" className="modal-title">
              Xác nhận xóa công việc
            </h2>
            <p id="delete-modal-desc" className="delete-desc">
              Bạn có chắc muốn xóa công việc{' '}
              <strong>&ldquo;{task.title}&rdquo;</strong>? Hành động này sẽ xóa
              vĩnh viễn dữ liệu khỏi MongoDB và không thể hoàn tác.
            </p>
          </div>
        </div>

        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={submitting}
            autoFocus
          >
            Hủy
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={handleConfirm}
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="spin" aria-hidden="true" />
                Đang xóa...
              </>
            ) : (
              <>
                <Trash2 size={16} aria-hidden="true" />
                Xóa công việc
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

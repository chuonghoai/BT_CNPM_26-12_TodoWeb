import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckSquare, RefreshCw } from 'lucide-react';
import {
  createTask,
  deleteTask,
  extractErrorMessage,
  fetchTaskStats,
  fetchTasks,
  toggleTaskCompletion,
  updateTask,
} from './api/tasksApi';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { EditTaskModal } from './components/EditTaskModal';
import { FilterBar } from './components/FilterBar';
import { StatsOverview } from './components/StatsOverview';
import { TaskForm } from './components/TaskForm';
import { TaskList } from './components/TaskList';
import { Toast, type ToastMessage } from './components/Toast';
import type {
  CreateTaskPayload,
  Task,
  TaskFilter,
  TaskStats,
  UpdateTaskPayload,
} from './types/task';

const INITIAL_STATS: TaskStats = {
  total: 0,
  completed: 0,
  incomplete: 0,
  overdue: 0,
  highPriority: 0,
};

export function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<TaskStats>(INITIAL_STATS);
  const [activeFilter, setActiveFilter] = useState<TaskFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [isLoadingTasks, setIsLoadingTasks] = useState(true);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [listError, setListError] = useState('');
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const toastIdRef = useRef(0);
  const requestSeqRef = useRef(0);

  const showToast = useCallback((type: ToastMessage['type'], text: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastIdRef.current += 1;
    setToast({ id: toastIdRef.current, type, text });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const loadTasks = useCallback(
    async (filter: TaskFilter, search: string, showSpinner = true) => {
      const seq = ++requestSeqRef.current;
      if (showSpinner) {
        setIsLoadingTasks(true);
      }
      setListError('');
      try {
        const data = await fetchTasks(filter, search);
        if (seq === requestSeqRef.current) {
          setTasks(data);
        }
      } catch (err) {
        if (seq === requestSeqRef.current) {
          setListError(extractErrorMessage(err));
        }
      } finally {
        if (seq === requestSeqRef.current) {
          setIsLoadingTasks(false);
        }
      }
    },
    [],
  );

  const loadStats = useCallback(async (showSpinner = false) => {
    if (showSpinner) {
      setIsLoadingStats(true);
    }
    try {
      const data = await fetchTaskStats();
      setStats(data);
    } catch {
      // List error banner already communicates connection failures cleanly.
    } finally {
      setIsLoadingStats(false);
    }
  }, []);

  useEffect(() => {
    void loadTasks(activeFilter, debouncedSearch, true);
  }, [activeFilter, debouncedSearch, loadTasks]);

  useEffect(() => {
    void loadStats(true);
  }, [loadStats]);

  const refreshAll = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        loadTasks(activeFilter, debouncedSearch, false),
        loadStats(false),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }, [activeFilter, debouncedSearch, loadTasks, loadStats]);

  const handleCreate = useCallback(
    async (payload: CreateTaskPayload) => {
      await createTask(payload);
      await Promise.all([
        loadTasks(activeFilter, debouncedSearch, false),
        loadStats(false),
      ]);
      showToast('success', 'Đã thêm công việc mới.');
    },
    [activeFilter, debouncedSearch, loadTasks, loadStats, showToast],
  );

  const handleUpdate = useCallback(
    async (id: string, payload: UpdateTaskPayload) => {
      await updateTask(id, payload);
      await Promise.all([
        loadTasks(activeFilter, debouncedSearch, false),
        loadStats(false),
      ]);
      showToast('success', 'Đã cập nhật thông tin công việc.');
    },
    [activeFilter, debouncedSearch, loadTasks, loadStats, showToast],
  );

  const handleToggle = useCallback(
    async (task: Task) => {
      setTogglingId(task.id);
      try {
        const updated = await toggleTaskCompletion(task.id);
        await Promise.all([
          loadTasks(activeFilter, debouncedSearch, false),
          loadStats(false),
        ]);
        showToast(
          'success',
          updated.isCompleted
            ? `Đã hoàn thành "${updated.title}".`
            : `Đã chuyển "${updated.title}" về chưa hoàn thành.`,
        );
      } catch (err) {
        showToast('error', extractErrorMessage(err));
      } finally {
        setTogglingId(null);
      }
    },
    [activeFilter, debouncedSearch, loadTasks, loadStats, showToast],
  );

  const handleDelete = useCallback(
    async (id: string) => {
      await deleteTask(id);
      await Promise.all([
        loadTasks(activeFilter, debouncedSearch, false),
        loadStats(false),
      ]);
      showToast('success', 'Đã xóa công việc khỏi hệ thống.');
    },
    [activeFilter, debouncedSearch, loadTasks, loadStats, showToast],
  );

  const handleResetFilters = useCallback(() => {
    setActiveFilter('all');
    setSearchQuery('');
    setDebouncedSearch('');
  }, []);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              <CheckSquare size={20} strokeWidth={2.4} />
            </span>
            <div>
              <h1 className="brand-title">Quản lý công việc</h1>
              <p className="brand-subtitle">
                Theo dõi nhiệm vụ, hạn hoàn thành và mức độ ưu tiên
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-compact"
            onClick={() => void refreshAll()}
            disabled={isRefreshing}
            aria-label="Làm mới dữ liệu"
          >
            <RefreshCw
              size={15}
              className={isRefreshing ? 'spin' : undefined}
              aria-hidden="true"
            />
            <span>Làm mới</span>
          </button>
        </div>
      </header>

      <main className="app-main">
        <StatsOverview
          stats={stats}
          activeFilter={activeFilter}
          onSelectFilter={setActiveFilter}
          isLoading={isLoadingStats}
        />

        <div className="workspace-grid">
          <TaskForm onCreate={handleCreate} />

          <section className="list-panel" aria-labelledby="task-list-heading">
            <div className="list-panel-header">
              <div>
                <h2 id="task-list-heading" className="panel-title">
                  Danh sách công việc
                </h2>
                <p className="panel-subtitle">
                  Hiển thị{' '}
                  <strong className="tabular-nums">{tasks.length}</strong> công
                  việc phù hợp với bộ lọc hiện tại.
                </p>
              </div>
            </div>

            <FilterBar
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              stats={stats}
            />

            <TaskList
              tasks={tasks}
              activeFilter={activeFilter}
              searchQuery={debouncedSearch}
              isLoading={isLoadingTasks}
              error={listError}
              togglingId={togglingId}
              onRetry={() => void refreshAll()}
              onToggle={handleToggle}
              onEdit={setEditingTask}
              onDelete={setDeletingTask}
              onResetFilters={handleResetFilters}
            />
          </section>
        </div>
      </main>

      <EditTaskModal
        task={editingTask}
        onClose={() => setEditingTask(null)}
        onSave={handleUpdate}
      />

      <DeleteConfirmModal
        task={deletingTask}
        onClose={() => setDeletingTask(null)}
        onConfirm={handleDelete}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

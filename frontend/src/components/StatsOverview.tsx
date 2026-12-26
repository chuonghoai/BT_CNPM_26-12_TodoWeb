import {
  AlertTriangle,
  CheckCircle2,
  Hourglass,
  ListTodo,
} from 'lucide-react';
import type { TaskFilter, TaskStats } from '../types/task';

interface StatsOverviewProps {
  stats: TaskStats;
  activeFilter: TaskFilter;
  onSelectFilter: (filter: TaskFilter) => void;
  isLoading: boolean;
}

export function StatsOverview({
  stats,
  activeFilter,
  onSelectFilter,
  isLoading,
}: StatsOverviewProps) {
  const completionRate =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const cards: {
    id: TaskFilter;
    label: string;
    value: number;
    icon: typeof ListTodo;
    tone: 'neutral' | 'success' | 'info' | 'danger';
    hint: string;
  }[] = [
    {
      id: 'all',
      label: 'Tổng công việc',
      value: stats.total,
      icon: ListTodo,
      tone: 'neutral',
      hint: 'Tất cả nhiệm vụ',
    },
    {
      id: 'completed',
      label: 'Hoàn thành',
      value: stats.completed,
      icon: CheckCircle2,
      tone: 'success',
      hint: `${completionRate}% tiến độ`,
    },
    {
      id: 'incomplete',
      label: 'Chưa hoàn thành',
      value: stats.incomplete,
      icon: Hourglass,
      tone: 'info',
      hint: 'Đang chờ thực hiện',
    },
    {
      id: 'overdue',
      label: 'Quá hạn',
      value: stats.overdue,
      icon: AlertTriangle,
      tone: 'danger',
      hint: stats.overdue > 0 ? 'Cần ưu tiên xử lý' : 'Không có việc trễ',
    },
  ];

  return (
    <section className="stats-section" aria-label="Thống kê công việc">
      <div className="stats-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          const isActive = activeFilter === card.id;
          return (
            <button
              key={card.id}
              type="button"
              className={`stat-card stat-${card.tone} ${isActive ? 'is-active' : ''}`}
              onClick={() => onSelectFilter(card.id)}
              aria-pressed={isActive}
            >
              <div className="stat-top">
                <span className="stat-label">{card.label}</span>
                <span className="stat-icon-wrap" aria-hidden="true">
                  <Icon size={17} strokeWidth={2} />
                </span>
              </div>
              <div className="stat-value">
                {isLoading ? <span className="stat-skeleton" /> : card.value}
              </div>
              <span className="stat-hint">{card.hint}</span>
            </button>
          );
        })}
      </div>

      <div className="progress-strip" aria-label={`Tiến độ hoàn thành ${completionRate}%`}>
        <div className="progress-meta">
          <span className="progress-label">Tiến độ hoàn thành chung</span>
          <span className="progress-value">
            {stats.completed}/{stats.total} công việc ({completionRate}%)
          </span>
        </div>
        <div className="progress-track" role="progressbar" aria-valuenow={completionRate} aria-valuemin={0} aria-valuemax={100}>
          <div
            className="progress-fill"
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>
    </section>
  );
}

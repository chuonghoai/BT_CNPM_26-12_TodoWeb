import { Search, X } from 'lucide-react';
import type { TaskFilter, TaskStats } from '../types/task';

interface FilterBarProps {
  activeFilter: TaskFilter;
  onFilterChange: (filter: TaskFilter) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  stats: TaskStats;
}

export function FilterBar({
  activeFilter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  stats,
}: FilterBarProps) {
  const filters: {
    id: TaskFilter;
    label: string;
    count: number;
    tone?: 'danger' | 'high';
  }[] = [
    { id: 'all', label: 'Tất cả', count: stats.total },
    { id: 'incomplete', label: 'Chưa hoàn thành', count: stats.incomplete },
    { id: 'completed', label: 'Đã hoàn thành', count: stats.completed },
    { id: 'high', label: 'Ưu tiên cao', count: stats.highPriority, tone: 'high' },
    { id: 'overdue', label: 'Quá hạn', count: stats.overdue, tone: 'danger' },
  ];

  return (
    <div className="filter-bar">
      <div className="filter-tabs" role="tablist" aria-label="Bộ lọc công việc">
        {filters.map((item) => {
          const isActive = activeFilter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`filter-pill ${isActive ? 'is-active' : ''} ${item.tone ? `tone-${item.tone}` : ''}`}
              onClick={() => onFilterChange(item.id)}
            >
              <span>{item.label}</span>
              <span className="filter-count">{item.count}</span>
            </button>
          );
        })}
      </div>

      <div className="search-wrap">
        <Search size={16} className="search-icon" aria-hidden="true" />
        <input
          type="search"
          className="search-input"
          placeholder="Tìm theo tên hoặc mô tả..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Tìm kiếm công việc"
        />
        {searchQuery && (
          <button
            type="button"
            className="search-clear"
            onClick={() => onSearchChange('')}
            aria-label="Xóa từ khóa tìm kiếm"
          >
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

import { IsIn, IsOptional, IsString } from 'class-validator';

export type TaskFilter = 'all' | 'completed' | 'incomplete' | 'high' | 'overdue';

const ALLOWED_FILTERS: TaskFilter[] = [
  'all',
  'completed',
  'incomplete',
  'high',
  'overdue',
];

export class FilterTasksDto {
  @IsOptional()
  @IsIn(ALLOWED_FILTERS, {
    message: 'Bộ lọc phải là all, completed, incomplete, high hoặc overdue',
  })
  filter?: TaskFilter;

  @IsOptional()
  @IsString({ message: 'Từ khóa tìm kiếm phải là chuỗi ký tự' })
  search?: string;
}

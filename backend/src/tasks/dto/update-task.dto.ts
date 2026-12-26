import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { TaskPriority } from '../schemas/task.schema';

export class UpdateTaskDto {
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Tên công việc phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'Tên công việc không được để trống' })
  @MaxLength(200, { message: 'Tên công việc không vượt quá 200 ký tự' })
  title?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Mô tả phải là chuỗi ký tự' })
  @MaxLength(2000, { message: 'Mô tả không vượt quá 2000 ký tự' })
  description?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Hạn hoàn thành không đúng định dạng ngày giờ' })
  deadline?: string;

  @IsOptional()
  @IsEnum(TaskPriority, {
    message: 'Mức độ ưu tiên phải là Low, Medium hoặc High',
  })
  priority?: TaskPriority;

  @IsOptional()
  @IsBoolean({ message: 'Trạng thái hoàn thành phải là kiểu boolean' })
  isCompleted?: boolean;
}

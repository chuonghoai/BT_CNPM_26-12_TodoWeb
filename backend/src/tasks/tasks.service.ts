import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { CreateTaskDto } from './dto/create-task.dto';
import { FilterTasksDto } from './dto/filter-tasks.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task, TaskDocument, TaskPriority } from './schemas/task.schema';

export interface TaskStats {
  total: number;
  completed: number;
  incomplete: number;
  overdue: number;
  highPriority: number;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name) private readonly taskModel: Model<TaskDocument>,
  ) {}

  private validateObjectId(id: string): void {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID công việc không hợp lệ');
    }
  }

  async create(dto: CreateTaskDto): Promise<TaskDocument> {
    const task = new this.taskModel({
      title: dto.title,
      description: dto.description ?? '',
      deadline: new Date(dto.deadline),
      priority: dto.priority ?? TaskPriority.MEDIUM,
      isCompleted: false,
    });
    return task.save();
  }

  async findAll(query: FilterTasksDto): Promise<TaskDocument[]> {
    const mongoFilter: FilterQuery<TaskDocument> = {};
    const now = new Date();

    switch (query.filter) {
      case 'completed':
        mongoFilter.isCompleted = true;
        break;
      case 'incomplete':
        mongoFilter.isCompleted = false;
        break;
      case 'high':
        mongoFilter.priority = TaskPriority.HIGH;
        break;
      case 'overdue':
        mongoFilter.isCompleted = false;
        mongoFilter.deadline = { $lt: now };
        break;
      case 'all':
      default:
        break;
    }

    const search = query.search?.trim();
    if (search) {
      const pattern = escapeRegex(search);
      mongoFilter.$or = [
        { title: { $regex: pattern, $options: 'i' } },
        { description: { $regex: pattern, $options: 'i' } },
      ];
    }

    return this.taskModel.find(mongoFilter).sort({ createdAt: -1 }).exec();
  }

  async getStats(): Promise<TaskStats> {
    const now = new Date();
    const [total, completed, incomplete, overdue, highPriority] =
      await Promise.all([
        this.taskModel.countDocuments({}).exec(),
        this.taskModel.countDocuments({ isCompleted: true }).exec(),
        this.taskModel.countDocuments({ isCompleted: false }).exec(),
        this.taskModel
          .countDocuments({ isCompleted: false, deadline: { $lt: now } })
          .exec(),
        this.taskModel.countDocuments({ priority: TaskPriority.HIGH }).exec(),
      ]);

    return {
      total,
      completed,
      incomplete,
      overdue,
      highPriority,
    };
  }

  async findOne(id: string): Promise<TaskDocument> {
    this.validateObjectId(id);
    const task = await this.taskModel.findById(id).exec();
    if (!task) {
      throw new NotFoundException('Không tìm thấy công việc');
    }
    return task;
  }

  async update(id: string, dto: UpdateTaskDto): Promise<TaskDocument> {
    this.validateObjectId(id);
    const updatePayload: Record<string, unknown> = {};

    if (dto.title !== undefined) {
      updatePayload.title = dto.title;
    }
    if (dto.description !== undefined) {
      updatePayload.description = dto.description;
    }
    if (dto.deadline !== undefined) {
      updatePayload.deadline = new Date(dto.deadline);
    }
    if (dto.priority !== undefined) {
      updatePayload.priority = dto.priority;
    }
    if (dto.isCompleted !== undefined) {
      updatePayload.isCompleted = dto.isCompleted;
    }

    const updated = await this.taskModel
      .findByIdAndUpdate(id, updatePayload, { new: true, runValidators: true })
      .exec();

    if (!updated) {
      throw new NotFoundException('Không tìm thấy công việc để cập nhật');
    }
    return updated;
  }

  async toggleComplete(id: string): Promise<TaskDocument> {
    this.validateObjectId(id);
    const task = await this.taskModel.findById(id).exec();
    if (!task) {
      throw new NotFoundException('Không tìm thấy công việc');
    }
    task.isCompleted = !task.isCompleted;
    return task.save();
  }

  async remove(id: string): Promise<{ deleted: true; id: string }> {
    this.validateObjectId(id);
    const deleted = await this.taskModel.findByIdAndDelete(id).exec();
    if (!deleted) {
      throw new NotFoundException('Không tìm thấy công việc để xóa');
    }
    return { deleted: true, id: deleted._id.toString() };
  }
}

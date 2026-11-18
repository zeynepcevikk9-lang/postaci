import { PrismaRepository } from '@gitroom/nestjs-libraries/database/prisma/prisma.service';
import { Injectable } from '@nestjs/common';

const todoSelect = {
  id: true,
  title: true,
  dueDate: true,
  done: true,
  doneAt: true,
  createdAt: true,
} as const;

@Injectable()
export class TodoRepository {
  constructor(private _todo: PrismaRepository<'todoItem'>) {}

  // Açık görevler önde, bitiş tarihi yakın olan önce, tarihsizler en sonda.
  list(organizationId: string) {
    return this._todo.model.todoItem.findMany({
      where: { organizationId, deletedAt: null },
      orderBy: [
        { done: 'asc' },
        { dueDate: { sort: 'asc', nulls: 'last' } },
        { createdAt: 'desc' },
      ],
      select: todoSelect,
      take: 500,
    });
  }

  count(organizationId: string) {
    return this._todo.model.todoItem.count({
      where: { organizationId, deletedAt: null },
    });
  }

  create(
    organizationId: string,
    values: { title: string; dueDate: Date | null }
  ) {
    return this._todo.model.todoItem.create({
      data: { organizationId, ...values },
      select: todoSelect,
    });
  }

  // Yalnızca bu hesabın görevi güncellenir; bulunamazsa null döner.
  async update(
    organizationId: string,
    id: string,
    values: {
      title?: string;
      dueDate?: Date | null;
      done?: boolean;
      doneAt?: Date | null;
    }
  ) {
    const result = await this._todo.model.todoItem.updateMany({
      where: { id, organizationId, deletedAt: null },
      data: values,
    });
    if (!result.count) {
      return null;
    }
    return this._todo.model.todoItem.findFirst({
      where: { id, organizationId },
      select: todoSelect,
    });
  }

  async remove(organizationId: string, id: string) {
    const result = await this._todo.model.todoItem.updateMany({
      where: { id, organizationId, deletedAt: null },
      data: { deletedAt: new Date() },
    });
    return result.count > 0;
  }
}

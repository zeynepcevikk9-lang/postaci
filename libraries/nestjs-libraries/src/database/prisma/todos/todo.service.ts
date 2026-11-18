import { HttpException, Injectable } from '@nestjs/common';
import { TodoRepository } from '@gitroom/nestjs-libraries/database/prisma/todos/todo.repository';
import {
  CreateTodoDto,
  UpdateTodoDto,
} from '@gitroom/nestjs-libraries/dtos/todos/todo.dto';

// Bir hesabın tutabileceği en fazla görev (silinenler sayılmaz)
const MAX_TODOS = 500;

const toDate = (value?: string | null) => (value ? new Date(value) : null);

@Injectable()
export class TodoService {
  constructor(private _todoRepository: TodoRepository) {}

  list(organizationId: string) {
    return this._todoRepository.list(organizationId);
  }

  async create(organizationId: string, body: CreateTodoDto) {
    const title = body.title.trim();
    if (!title) {
      throw new HttpException('title is required', 400);
    }
    if ((await this._todoRepository.count(organizationId)) >= MAX_TODOS) {
      throw new HttpException('too many to-do items', 400);
    }
    return this._todoRepository.create(organizationId, {
      title,
      dueDate: toDate(body.dueDate),
    });
  }

  async update(organizationId: string, id: string, body: UpdateTodoDto) {
    const values: {
      title?: string;
      dueDate?: Date | null;
      done?: boolean;
      doneAt?: Date | null;
    } = {};

    if (body.title !== undefined) {
      const title = body.title.trim();
      if (!title) {
        throw new HttpException('title is required', 400);
      }
      values.title = title;
    }
    if (body.dueDate !== undefined) {
      values.dueDate = toDate(body.dueDate);
    }
    if (body.done !== undefined) {
      values.done = body.done;
      values.doneAt = body.done ? new Date() : null;
    }

    const todo = await this._todoRepository.update(organizationId, id, values);
    if (!todo) {
      throw new HttpException('to-do item not found', 404);
    }
    return todo;
  }

  async remove(organizationId: string, id: string) {
    if (!(await this._todoRepository.remove(organizationId, id))) {
      throw new HttpException('to-do item not found', 404);
    }
    return { ok: true };
  }
}

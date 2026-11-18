import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Organization } from '@prisma/client';
import { GetOrgFromRequest } from '@gitroom/nestjs-libraries/user/org.from.request';
import { TodoService } from '@gitroom/nestjs-libraries/database/prisma/todos/todo.service';
import {
  CreateTodoDto,
  UpdateTodoDto,
} from '@gitroom/nestjs-libraries/dtos/todos/todo.dto';

// Postacı: yapılacaklar. Hesabın bütün kullanıcıları kendi hesabının görevlerini görür ve düzenler.
@ApiTags('Todos')
@Controller('/todos')
export class TodosController {
  constructor(private _todoService: TodoService) {}

  @Get('/')
  list(@GetOrgFromRequest() org: Organization) {
    return this._todoService.list(org.id);
  }

  @Post('/')
  create(@GetOrgFromRequest() org: Organization, @Body() body: CreateTodoDto) {
    return this._todoService.create(org.id, body);
  }

  @Put('/:id')
  update(
    @GetOrgFromRequest() org: Organization,
    @Param('id') id: string,
    @Body() body: UpdateTodoDto
  ) {
    return this._todoService.update(org.id, id, body);
  }

  @Delete('/:id')
  remove(@GetOrgFromRequest() org: Organization, @Param('id') id: string) {
    return this._todoService.remove(org.id, id);
  }
}

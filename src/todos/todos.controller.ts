import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TodosService } from './todos.service';
import type { RequestWithUser } from '../auth/types/request-with-user.type';

interface CreateTodoBody {
  title: string;
  description: string;
  priority: string;
  deadline?: Date;
}

interface UpdateTodoBody {
  title: string;
  completed: boolean;
  description: string;
  priority: string;
  deadline?: Date;
}

@Controller('todos')
@UseGuards(AuthGuard('jwt'))
export class TodosController {
  constructor(private todosService: TodosService) {}

  @Get()
  findAll(@Request() req: RequestWithUser) {
    return this.todosService.findAll(req.user.sub);
  }

  @Get(':id')
  findOne(@Request() req: RequestWithUser, @Param('id') id: string) {
    return this.todosService.findOne(+id, req.user.sub);
  }

  @Post()
  create(@Request() req: RequestWithUser, @Body() body: CreateTodoBody) {
    return this.todosService.create(
      req.user.sub,
      body.title,
      body.description,
      body.priority,
      body.deadline,
    );
  }

  @Put(':id')
  update(
    @Request() req: RequestWithUser,
    @Param('id') id: string,
    @Body() body: UpdateTodoBody,
  ) {
    return this.todosService.update(
      +id,
      req.user.sub,
      body.title,
      body.completed,
      body.description,
      body.priority,
      body.deadline,
    );
  }

  @Delete(':id')
  remove(@Request() req: RequestWithUser, @Param('id') id: string) {
    return this.todosService.remove(+id, req.user.sub);
  }
}

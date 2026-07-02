import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Todo } from './todo.entity';

@Injectable()
export class TodosService {
  constructor(
    @InjectRepository(Todo)
    private todosRepository: Repository<Todo>,
  ) {}

  async findAll(userId: number): Promise<Todo[]> {
    return this.todosRepository.find({ where: { userId } });
  }

  async findOne(id: number, userId: number): Promise<Todo | null> {
    return this.todosRepository.findOne({ where: { id, userId } });
  }

  async create(
    userId: number,
    title: string,
    description: string,
    priority: string,
    deadline?: Date,
  ): Promise<Todo> {
    const todo = this.todosRepository.create({
      userId,
      title,
      description,
      priority,
      deadline,
    });
    return this.todosRepository.save(todo);
  }

  async update(
    id: number,
    userId: number,
    title: string,
    completed: boolean,
    description: string,
    priority: string,
    deadline?: Date,
  ): Promise<Todo | null> {
    await this.todosRepository.update(
      { id, userId },
      { title, completed, description, priority, deadline },
    );
    return this.todosRepository.findOne({ where: { id, userId } });
  }

  async remove(id: number, userId: number): Promise<void> {
    await this.todosRepository.delete({ id, userId });
  }
}

import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../users/user.entity';
import { Message } from './message.entity';

@Entity()
export class Room {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @ManyToOne(() => User, { eager: false })
  createdBy!: User;

  @Column()
  createdById!: number;

  @OneToMany(() => Message, (message) => message.room)
  messages!: Message[];

  @CreateDateColumn()
  createdAt!: Date;
}

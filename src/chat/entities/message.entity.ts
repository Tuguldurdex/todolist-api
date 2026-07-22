import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../users/user.entity';
import { Room } from './room.entity';

@Entity()
export class Message {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Room, (room) => room.messages, { onDelete: 'CASCADE' })
  room!: Room;

  @Column()
  roomId!: string;

  @ManyToOne(() => User, { eager: true })
  sender!: User;

  @Column()
  senderId!: number;

  @Column()
  text!: string;

  @CreateDateColumn()
  createdAt!: Date;
}

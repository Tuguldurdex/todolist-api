import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Room } from './entities/room.entity';
import { Message } from './entities/message.entity';
import { RoomMember } from './entities/room-member.entity';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Room)
    private roomsRepository: Repository<Room>,
    @InjectRepository(Message)
    private messagesRepository: Repository<Message>,
    @InjectRepository(RoomMember)
    private roomMembersRepository: Repository<RoomMember>,
  ) {}

  async createRoom(name: string, createdById: number): Promise<Room> {
    const room = this.roomsRepository.create({ name, createdById });
    const saved = await this.roomsRepository.save(room);
    await this.addMember(saved.id, createdById);
    return saved;
  }

  async findRoomById(roomId: string): Promise<Room> {
    const room = await this.roomsRepository.findOne({ where: { id: roomId } });
    if (!room) {
      throw new NotFoundException('Room олдсонгүй');
    }
    return room;
  }

  async addMember(roomId: string, userId: number): Promise<RoomMember> {
    const existing = await this.roomMembersRepository.findOne({
      where: { roomId, userId },
    });

    if (existing) {
      existing.joinedAt = new Date();
      return this.roomMembersRepository.save(existing);
    }

    const member = this.roomMembersRepository.create({ roomId, userId });
    return this.roomMembersRepository.save(member);
  }

  async getUserRooms(
    userId: number,
  ): Promise<
    { id: string; name: string; joinedAt: Date; isCreator: boolean }[]
  > {
    const memberships = await this.roomMembersRepository.find({
      where: { userId },
      relations: { room: true },
      order: { joinedAt: 'DESC' },
    });

    return memberships.map((m) => ({
      id: m.room.id,
      name: m.room.name,
      joinedAt: m.joinedAt,
      isCreator: m.room.createdById === userId,
    }));
  }

  async isMember(roomId: string, userId: number): Promise<boolean> {
    const existing = await this.roomMembersRepository.findOne({
      where: { roomId, userId },
    });
    return !!existing;
  }

  async deleteRoom(roomId: string, userId: number): Promise<void> {
    const room = await this.findRoomById(roomId);
    if (room.createdById !== userId) {
      throw new ForbiddenException(
        'Зөвхөн room-ыг үүсгэсэн хэрэглэгч устгах эрхтэй',
      );
    }
    await this.roomsRepository.remove(room);
  }

  async saveMessage(
    roomId: string,
    senderId: number,
    text: string,
  ): Promise<Message> {
    await this.findRoomById(roomId);

    const message = this.messagesRepository.create({
      roomId,
      senderId,
      text,
    });
    const saved = await this.messagesRepository.save(message);

    return this.messagesRepository.findOneOrFail({
      where: { id: saved.id },
      relations: { sender: true },
    });
  }

  async getRoomHistory(roomId: string): Promise<Message[]> {
    return this.messagesRepository.find({
      where: { roomId },
      relations: { sender: true },
      order: { createdAt: 'ASC' },
      take: 100,
    });
  }
}

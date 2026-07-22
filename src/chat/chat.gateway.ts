import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Logger, UsePipes, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { RoomIdDto } from './dto/room-id.dto';
import { SendMessageDto } from './dto/send-message.dto';

interface AuthenticatedSocket extends Socket {
  data: { user: { sub: number; email: string; username: string } };
}
const Emit = {
  ROOM_CREATE: 'room:create',
  ROOM_JOIN: 'room:join',
  ROOM_LEAVE: 'room:leave',
  MSG_SEND: 'message:send',
} as const;

const On = {
  ROOM_JOINED: 'room:joined',
  ROOM_LEFT: 'room:left',
  MSG_NEW: 'message:new',
  USER_JOINED: 'user:joined',
  USER_LEFT: 'user:left',
} as const;

@WebSocketGateway({
  cors: { origin: process.env.FRONTEND_URL, credentials: true },
})
@UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server!: Server;
  private readonly logger = new Logger(ChatGateway.name);

  constructor(
    private chatService: ChatService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token = client.handshake.auth?.token as string | undefined;
      if (!token) throw new Error('Token байхгүй');

      client.data.user = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });

      this.logger.log(`${client.data.user.email} холбогдлоо (${client.id})`);
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    this.logger.log(`${client.data.user?.email ?? 'Unknown'} салгагдлаа`);
  }

  @SubscribeMessage(Emit.ROOM_CREATE)
  async handleCreateRoom(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() dto: CreateRoomDto,
  ) {
    const { sub } = client.data.user;
    const room = await this.chatService.createRoom(dto.name, sub);
    await client.join(room.id);
    return { room: { id: room.id, name: room.name } };
  }

  @SubscribeMessage(Emit.ROOM_JOIN)
  async handleJoinRoom(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() dto: RoomIdDto,
  ) {
    const { sub, email } = client.data.user;
    const [room, history] = await Promise.all([
      this.chatService.findRoomById(dto.roomId),
      this.chatService.getRoomHistory(dto.roomId),
    ]);

    await this.chatService.addMember(room.id, sub);
    await client.join(room.id);

    client.emit(On.ROOM_JOINED, { room, messages: history });
    client.to(room.id).emit(On.USER_JOINED, { roomId: room.id, email });
  }

  @SubscribeMessage(Emit.ROOM_LEAVE)
  async handleLeaveRoom(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() dto: RoomIdDto,
  ) {
    await client.leave(dto.roomId);
    client.emit(On.ROOM_LEFT, { roomId: dto.roomId });
    client.to(dto.roomId).emit(On.USER_LEFT, {
      roomId: dto.roomId,
      email: client.data.user?.email,
    });
  }

  @SubscribeMessage(Emit.MSG_SEND)
  async handleMessage(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() dto: SendMessageDto,
  ) {
    const msg = await this.chatService.saveMessage(
      dto.roomId,
      client.data.user.sub,
      dto.text,
    );

    this.server.to(dto.roomId).emit(On.MSG_NEW, {
      id: msg.id,
      roomId: msg.roomId,
      senderId: msg.senderId,
      senderEmail: msg.sender.email,
      senderUsername: msg.sender.username,
      text: msg.text,
      createdAt: msg.createdAt,
    });
  }
}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ChatGateway } from './chat.gateway';
import { ChatService } from './chat.service';
import { RoomsController } from './rooms.controller';
import { Room } from './entities/room.entity';
import { Message } from './entities/message.entity';
import { RoomMember } from './entities/room-member.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Room, Message, RoomMember]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: { expiresIn: '7d' },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [RoomsController],
  providers: [ChatGateway, ChatService],
})
export class ChatModule {}

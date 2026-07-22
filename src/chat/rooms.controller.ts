import {
  Controller,
  Delete,
  Get,
  Param,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ChatService } from './chat.service';
import type { RequestWithUser } from '../auth/types/request-with-user.type';

@Controller('rooms')
@UseGuards(AuthGuard('jwt'))
export class RoomsController {
  constructor(private chatService: ChatService) {}

  @Get('my-rooms')
  getMyRooms(@Request() req: RequestWithUser) {
    return this.chatService.getUserRooms(req.user.sub);
  }

  @Delete(':id')
  deleteRoom(@Request() req: RequestWithUser, @Param('id') id: string) {
    return this.chatService.deleteRoom(id, req.user.sub);
  }
}

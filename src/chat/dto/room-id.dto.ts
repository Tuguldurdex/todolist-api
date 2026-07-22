import { IsString, IsNotEmpty, IsUUID } from 'class-validator';

export class RoomIdDto {
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  roomId!: string;
}

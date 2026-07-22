import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class CreateRoomDto {
  @IsString()
  @IsNotEmpty({ message: 'Room-ы нэр хоосон байж болохгүй' })
  @MaxLength(100)
  name!: string;
}

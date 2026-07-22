import { IsString, IsNotEmpty, IsUUID, MaxLength } from 'class-validator';

export class SendMessageDto {
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  roomId!: string;

  @IsString()
  @IsNotEmpty({ message: 'Мессеж хоосон байж болохгүй' })
  @MaxLength(2000)
  text!: string;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEnum, IsOptional, IsObject } from 'class-validator';
import { MessageSender } from '../../../database/entities';

export class CreateMessageDto {
  @ApiProperty({
    description: 'Message sender',
    enum: MessageSender,
    example: MessageSender.USER,
  })
  @IsEnum(MessageSender)
  @IsNotEmpty()
  sender: MessageSender;

  @ApiProperty({
    description: 'Message content',
    example: 'What is the meaning of life?',
  })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({
    description: 'Context from RAG (retrieved documents, metadata)',
    example: {
      documents: ['doc1', 'doc2'],
      scores: [0.95, 0.87],
    },
    required: false,
  })
  @IsObject()
  @IsOptional()
  context?: Record<string, any>;
}



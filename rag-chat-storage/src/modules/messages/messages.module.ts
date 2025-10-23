import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MessagesService } from './messages.service';
import { MessagesController } from './messages.controller';
import { ChatMessage, ChatSession } from '../../database/entities';

@Module({
  imports: [TypeOrmModule.forFeature([ChatMessage, ChatSession])],
  controllers: [MessagesController],
  providers: [MessagesService],
})
export class MessagesModule {}



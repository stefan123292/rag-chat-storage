import {
  Injectable,
  NotFoundException,
  Logger,
  InternalServerErrorException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChatMessage, ChatSession } from '../../database/entities';
import { CreateMessageDto } from './dto/create-message.dto';
import { QueryMessageDto } from './dto/query-message.dto';

@Injectable()
export class MessagesService {
  private readonly logger = new Logger(MessagesService.name);

  constructor(
    @InjectRepository(ChatMessage)
    private readonly messageRepository: Repository<ChatMessage>,
    @InjectRepository(ChatSession)
    private readonly sessionRepository: Repository<ChatSession>,
  ) {}

  async create(sessionId: string, createMessageDto: CreateMessageDto): Promise<ChatMessage> {
    try {
      // Verify session exists
      const session = await this.sessionRepository.findOne({
        where: { id: sessionId },
      });

      if (!session) {
        throw new NotFoundException(`Session with ID ${sessionId} not found`);
      }

      const message = this.messageRepository.create({
        ...createMessageDto,
        sessionId,
      });

      const savedMessage = await this.messageRepository.save(message);
      this.logger.log(`Created message ${savedMessage.id} in session ${sessionId}`);
      
      return savedMessage;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to create message: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to create message');
    }
  }

  async findAllBySession(sessionId: string, query: QueryMessageDto) {
    try {
      // Verify session exists
      const session = await this.sessionRepository.findOne({
        where: { id: sessionId },
      });

      if (!session) {
        throw new NotFoundException(`Session with ID ${sessionId} not found`);
      }

      const { page = 1, limit = 50 } = query;

      const [data, total] = await this.messageRepository.findAndCount({
        where: { sessionId },
        order: { timestamp: 'ASC' },
        skip: (page - 1) * limit,
        take: limit,
      });

      this.logger.log(`Retrieved ${data.length} messages from session ${sessionId}`);

      return {
        data,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to retrieve messages: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to retrieve messages');
    }
  }
}



import {
  Injectable,
  NotFoundException,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChatSession } from '../../database/entities';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';
import { QuerySessionDto } from './dto/query-session.dto';

@Injectable()
export class SessionsService {
  private readonly logger = new Logger(SessionsService.name);

  constructor(
    @InjectRepository(ChatSession)
    private readonly sessionRepository: Repository<ChatSession>,
  ) {}

  async create(createSessionDto: CreateSessionDto): Promise<ChatSession> {
    try {
      const session = this.sessionRepository.create(createSessionDto);
      const savedSession = await this.sessionRepository.save(session);
      this.logger.log(`Created session ${savedSession.id} for user ${savedSession.userId}`);
      return savedSession;
    } catch (error) {
      this.logger.error(`Failed to create session: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to create session');
    }
  }

  async findAll(query: QuerySessionDto) {
    try {
      const { userId, isFavorite, search, page = 1, limit = 10 } = query;
      
      const queryBuilder = this.sessionRepository.createQueryBuilder('session');
      
      if (userId) {
        queryBuilder.andWhere('session.userId = :userId', { userId });
      }
      
      if (isFavorite !== undefined) {
        queryBuilder.andWhere('session.isFavorite = :isFavorite', { isFavorite });
      }
      
      if (search) {
        // Use parameterized query to prevent SQL injection
        queryBuilder.andWhere('session.title ILIKE :search', { 
          search: `%${search}%` 
        });
      }

      queryBuilder
        .orderBy('session.createdAt', 'DESC')
        .skip((page - 1) * limit)
        .take(limit);

      const [data, total] = await queryBuilder.getManyAndCount();

      this.logger.log(`Retrieved ${data.length} sessions (page ${page})`);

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
      this.logger.error(`Failed to retrieve sessions: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to retrieve sessions');
    }
  }

  async findOne(id: string): Promise<ChatSession> {
    try {
      const session = await this.sessionRepository.findOne({
        where: { id },
        relations: ['messages'],
      });

      if (!session) {
        throw new NotFoundException(`Session with ID ${id} not found`);
      }

      return session;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to retrieve session ${id}: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to retrieve session');
    }
  }

  async update(id: string, updateSessionDto: UpdateSessionDto): Promise<ChatSession> {
    try {
      const session = await this.findOne(id);
      
      Object.assign(session, updateSessionDto);
      const updatedSession = await this.sessionRepository.save(session);
      
      this.logger.log(`Updated session ${id}`);
      return updatedSession;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to update session ${id}: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to update session');
    }
  }

  async remove(id: string): Promise<void> {
    try {
      const session = await this.findOne(id);
      await this.sessionRepository.softRemove(session);
      this.logger.log(`Deleted session ${id}`);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to delete session ${id}: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to delete session');
    }
  }
}



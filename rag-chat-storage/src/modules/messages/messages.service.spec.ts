import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { ChatMessage, ChatSession, MessageSender } from '../../database/entities';
import { CreateMessageDto } from './dto/create-message.dto';

describe('MessagesService', () => {
  let service: MessagesService;
  let messageRepository: Repository<ChatMessage>;
  let sessionRepository: Repository<ChatSession>;

  const mockSession: ChatSession = {
    id: 'session-uuid-123',
    userId: 'user-123',
    title: 'Test Session',
    isFavorite: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    messages: [],
  };

  const mockMessage: ChatMessage = {
    id: 'message-uuid-123',
    sessionId: 'session-uuid-123',
    sender: MessageSender.USER,
    content: 'Test message',
    context: null,
    timestamp: new Date(),
    session: mockSession,
  };

  const mockMessageRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findAndCount: jest.fn(),
  };

  const mockSessionRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MessagesService,
        {
          provide: getRepositoryToken(ChatMessage),
          useValue: mockMessageRepository,
        },
        {
          provide: getRepositoryToken(ChatSession),
          useValue: mockSessionRepository,
        },
      ],
    }).compile();

    service = module.get<MessagesService>(MessagesService);
    messageRepository = module.get<Repository<ChatMessage>>(
      getRepositoryToken(ChatMessage),
    );
    sessionRepository = module.get<Repository<ChatSession>>(
      getRepositoryToken(ChatSession),
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should successfully create a message', async () => {
      const createDto: CreateMessageDto = {
        sender: MessageSender.USER,
        content: 'Test message',
      };

      mockSessionRepository.findOne.mockResolvedValue(mockSession);
      mockMessageRepository.create.mockReturnValue(mockMessage);
      mockMessageRepository.save.mockResolvedValue(mockMessage);

      const result = await service.create('session-uuid-123', createDto);

      expect(result).toEqual(mockMessage);
      expect(mockSessionRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'session-uuid-123' },
      });
      expect(mockMessageRepository.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if session not found', async () => {
      const createDto: CreateMessageDto = {
        sender: MessageSender.USER,
        content: 'Test message',
      };

      mockSessionRepository.findOne.mockResolvedValue(null);

      await expect(
        service.create('non-existent', createDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAllBySession', () => {
    it('should return paginated messages for a session', async () => {
      const queryDto = { page: 1, limit: 50 };
      const messages = [mockMessage];

      mockSessionRepository.findOne.mockResolvedValue(mockSession);
      mockMessageRepository.findAndCount.mockResolvedValue([messages, 1]);

      const result = await service.findAllBySession('session-uuid-123', queryDto);

      expect(result.data).toEqual(messages);
      expect(result.meta).toEqual({
        total: 1,
        page: 1,
        limit: 50,
        totalPages: 1,
      });
    });

    it('should throw NotFoundException if session not found', async () => {
      const queryDto = { page: 1, limit: 50 };
      mockSessionRepository.findOne.mockResolvedValue(null);

      await expect(
        service.findAllBySession('non-existent', queryDto),
      ).rejects.toThrow(NotFoundException);
    });

    it('should order messages by timestamp ascending', async () => {
      const queryDto = { page: 1, limit: 50 };
      mockSessionRepository.findOne.mockResolvedValue(mockSession);
      mockMessageRepository.findAndCount.mockResolvedValue([[mockMessage], 1]);

      await service.findAllBySession('session-uuid-123', queryDto);

      expect(mockMessageRepository.findAndCount).toHaveBeenCalledWith({
        where: { sessionId: 'session-uuid-123' },
        order: { timestamp: 'ASC' },
        skip: 0,
        take: 50,
      });
    });
  });
});



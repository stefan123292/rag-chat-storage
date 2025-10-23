import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { SessionsService } from './sessions.service';
import { ChatSession } from '../../database/entities';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';

describe('SessionsService', () => {
  let service: SessionsService;
  let repository: Repository<ChatSession>;

  const mockSession: ChatSession = {
    id: 'test-uuid-123',
    userId: 'user-123',
    title: 'Test Session',
    isFavorite: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    messages: [],
  };

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findAndCount: jest.fn(),
    findOne: jest.fn(),
    softRemove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SessionsService,
        {
          provide: getRepositoryToken(ChatSession),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<SessionsService>(SessionsService);
    repository = module.get<Repository<ChatSession>>(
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
    it('should successfully create a session', async () => {
      const createDto: CreateSessionDto = {
        userId: 'user-123',
        title: 'Test Session',
      };

      mockRepository.create.mockReturnValue(mockSession);
      mockRepository.save.mockResolvedValue(mockSession);

      const result = await service.create(createDto);

      expect(result).toEqual(mockSession);
      expect(mockRepository.create).toHaveBeenCalledWith(createDto);
      expect(mockRepository.save).toHaveBeenCalledWith(mockSession);
    });

    it('should throw InternalServerErrorException on database error', async () => {
      const createDto: CreateSessionDto = {
        userId: 'user-123',
        title: 'Test Session',
      };

      mockRepository.create.mockReturnValue(mockSession);
      mockRepository.save.mockRejectedValue(new Error('Database error'));

      await expect(service.create(createDto)).rejects.toThrow(
        'Failed to create session',
      );
    });
  });

  describe('findAll', () => {
    it('should return paginated sessions', async () => {
      const queryDto = { page: 1, limit: 10 };
      const sessions = [mockSession];

      mockRepository.findAndCount.mockResolvedValue([sessions, 1]);

      const result = await service.findAll(queryDto);

      expect(result.data).toEqual(sessions);
      expect(result.meta).toEqual({
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    });

    it('should filter by userId', async () => {
      const queryDto = { userId: 'user-123', page: 1, limit: 10 };
      mockRepository.findAndCount.mockResolvedValue([[mockSession], 1]);

      await service.findAll(queryDto);

      expect(mockRepository.findAndCount).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
        order: { createdAt: 'DESC' },
        skip: 0,
        take: 10,
      });
    });
  });

  describe('findOne', () => {
    it('should return a session by id', async () => {
      mockRepository.findOne.mockResolvedValue(mockSession);

      const result = await service.findOne('test-uuid-123');

      expect(result).toEqual(mockSession);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'test-uuid-123' },
        relations: ['messages'],
      });
    });

    it('should throw NotFoundException if session not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a session', async () => {
      const updateDto: UpdateSessionDto = { title: 'Updated Title' };
      const updatedSession = { ...mockSession, title: 'Updated Title' };

      mockRepository.findOne.mockResolvedValue(mockSession);
      mockRepository.save.mockResolvedValue(updatedSession);

      const result = await service.update('test-uuid-123', updateDto);

      expect(result.title).toBe('Updated Title');
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if session not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update('non-existent', { title: 'New Title' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should soft delete a session', async () => {
      mockRepository.findOne.mockResolvedValue(mockSession);
      mockRepository.softRemove.mockResolvedValue(mockSession);

      await service.remove('test-uuid-123');

      expect(mockRepository.softRemove).toHaveBeenCalledWith(mockSession);
    });

    it('should throw NotFoundException if session not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.remove('non-existent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});



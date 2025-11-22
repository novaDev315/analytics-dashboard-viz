import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { QueriesService } from './queries.service';
import { PrismaService } from '../common/prisma/prisma.service';

describe('QueriesService', () => {
  let service: QueriesService;
  let prisma: PrismaService;

  const mockPrismaService = {
    query: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    queryCache: {
      findFirst: jest.fn(),
      create: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QueriesService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<QueriesService>(QueriesService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new query', async () => {
      const createDto = {
        name: 'Test Query',
        sqlQuery: 'SELECT * FROM users',
        dataSourceId: 'ds1',
        cacheDuration: 300,
      };

      const expectedQuery = {
        id: '1',
        ...createDto,
        organizationId: 'org1',
        createdById: 'user1',
      };

      mockPrismaService.query.create.mockResolvedValue(expectedQuery);

      const result = await service.create('user1', 'org1', createDto);

      expect(result).toEqual(expectedQuery);
    });
  });

  describe('findAll', () => {
    it('should return all queries for organization', async () => {
      const mockQueries = [
        { id: '1', name: 'Query 1', organizationId: 'org1' },
        { id: '2', name: 'Query 2', organizationId: 'org1' },
      ];

      mockPrismaService.query.findMany.mockResolvedValue(mockQueries);

      const result = await service.findAll('org1');

      expect(result).toEqual(mockQueries);
      expect(result).toHaveLength(2);
    });
  });
});

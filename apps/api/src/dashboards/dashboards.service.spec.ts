import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { DashboardsService } from './dashboards.service';
import { PrismaService } from '../common/prisma/prisma.service';

describe('DashboardsService', () => {
  let service: DashboardsService;
  let prisma: PrismaService;

  const mockPrismaService = {
    dashboard: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<DashboardsService>(DashboardsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new dashboard', async () => {
      const createDto = {
        name: 'Test Dashboard',
        description: 'Test description',
      };

      const expectedDashboard = {
        id: '1',
        ...createDto,
        organizationId: 'org1',
        createdById: 'user1',
        widgets: [],
      };

      mockPrismaService.dashboard.create.mockResolvedValue(expectedDashboard);

      const result = await service.create('user1', 'org1', createDto);

      expect(result).toEqual(expectedDashboard);
      expect(mockPrismaService.dashboard.create).toHaveBeenCalledWith({
        data: {
          ...createDto,
          organizationId: 'org1',
          createdById: 'user1',
        },
        include: { widgets: true },
      });
    });
  });

  describe('findOne', () => {
    it('should return a dashboard when found', async () => {
      const mockDashboard = {
        id: '1',
        name: 'Test Dashboard',
        organizationId: 'org1',
      };

      mockPrismaService.dashboard.findFirst.mockResolvedValue(mockDashboard);

      const result = await service.findOne('1', 'org1');

      expect(result).toEqual(mockDashboard);
    });

    it('should throw NotFoundException when dashboard not found', async () => {
      mockPrismaService.dashboard.findFirst.mockResolvedValue(null);

      await expect(service.findOne('999', 'org1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('generateShareToken', () => {
    it('should generate and save share token', async () => {
      const mockDashboard = {
        id: '1',
        name: 'Test Dashboard',
        organizationId: 'org1',
      };

      mockPrismaService.dashboard.findFirst.mockResolvedValue(mockDashboard);
      mockPrismaService.dashboard.update.mockResolvedValue({
        ...mockDashboard,
        shareToken: 'generated-token',
        isPublic: true,
      });

      const result = await service.generateShareToken('1', 'org1');

      expect(result.shareToken).toBeDefined();
      expect(result.isPublic).toBe(true);
    });
  });
});

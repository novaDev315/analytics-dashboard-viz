import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateDashboardDto } from './dto/create-dashboard.dto';
import { UpdateDashboardDto } from './dto/update-dashboard.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class DashboardsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, organizationId: string, createDashboardDto: CreateDashboardDto) {
    return this.prisma.dashboard.create({
      data: {
        ...createDashboardDto,
        organizationId,
        createdById: userId,
      },
      include: {
        widgets: true,
      },
    });
  }

  async findAll(organizationId: string) {
    return this.prisma.dashboard.findMany({
      where: { organizationId },
      include: {
        widgets: {
          include: {
            query: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        createdBy: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, organizationId: string) {
    const dashboard = await this.prisma.dashboard.findFirst({
      where: { id, organizationId },
      include: {
        widgets: {
          include: {
            query: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        comments: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!dashboard) {
      throw new NotFoundException('Dashboard not found');
    }

    return dashboard;
  }

  async findByShareToken(shareToken: string) {
    const dashboard = await this.prisma.dashboard.findUnique({
      where: { shareToken },
      include: {
        widgets: {
          include: {
            query: true,
          },
        },
      },
    });

    if (!dashboard || !dashboard.isPublic) {
      throw new NotFoundException('Dashboard not found or not public');
    }

    return dashboard;
  }

  async update(id: string, organizationId: string, updateDashboardDto: UpdateDashboardDto) {
    await this.findOne(id, organizationId);

    return this.prisma.dashboard.update({
      where: { id },
      data: updateDashboardDto,
      include: {
        widgets: true,
      },
    });
  }

  async remove(id: string, organizationId: string) {
    await this.findOne(id, organizationId);

    return this.prisma.dashboard.delete({
      where: { id },
    });
  }

  async generateShareToken(id: string, organizationId: string) {
    await this.findOne(id, organizationId);

    const shareToken = uuidv4();

    return this.prisma.dashboard.update({
      where: { id },
      data: {
        shareToken,
        isPublic: true,
      },
    });
  }

  async revokeShareToken(id: string, organizationId: string) {
    await this.findOne(id, organizationId);

    return this.prisma.dashboard.update({
      where: { id },
      data: {
        shareToken: null,
        isPublic: false,
      },
    });
  }
}

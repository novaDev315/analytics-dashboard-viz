import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateWidgetDto } from './dto/create-widget.dto';
import { UpdateWidgetDto } from './dto/update-widget.dto';

@Injectable()
export class WidgetsService {
  constructor(private prisma: PrismaService) {}

  async create(createWidgetDto: CreateWidgetDto) {
    return this.prisma.widget.create({
      data: createWidgetDto,
      include: {
        query: true,
      },
    });
  }

  async findAll(dashboardId: string) {
    return this.prisma.widget.findMany({
      where: { dashboardId },
      include: {
        query: true,
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(id: string) {
    const widget = await this.prisma.widget.findUnique({
      where: { id },
      include: {
        query: true,
        dashboard: {
          select: {
            id: true,
            name: true,
            organizationId: true,
          },
        },
      },
    });

    if (!widget) {
      throw new NotFoundException('Widget not found');
    }

    return widget;
  }

  async update(id: string, updateWidgetDto: UpdateWidgetDto) {
    await this.findOne(id);

    return this.prisma.widget.update({
      where: { id },
      data: updateWidgetDto,
      include: {
        query: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.widget.delete({
      where: { id },
    });
  }
}

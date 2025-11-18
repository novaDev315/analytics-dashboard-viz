import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async create(createReportDto: CreateReportDto) {
    return this.prisma.scheduledReport.create({
      data: createReportDto,
      include: {
        dashboard: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async findAll(dashboardId?: string) {
    return this.prisma.scheduledReport.findMany({
      where: dashboardId ? { dashboardId } : undefined,
      include: {
        dashboard: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const report = await this.prisma.scheduledReport.findUnique({
      where: { id },
      include: {
        dashboard: true,
        executions: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!report) {
      throw new NotFoundException('Scheduled report not found');
    }

    return report;
  }

  async update(id: string, updateReportDto: UpdateReportDto) {
    await this.findOne(id);

    return this.prisma.scheduledReport.update({
      where: { id },
      data: updateReportDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.scheduledReport.delete({
      where: { id },
    });
  }

  async toggle(id: string) {
    const report = await this.findOne(id);

    return this.prisma.scheduledReport.update({
      where: { id },
      data: { isActive: !report.isActive },
    });
  }
}

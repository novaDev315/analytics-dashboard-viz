import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateScheduledReportDto } from './dto/create-scheduled-report.dto';
import { UpdateScheduledReportDto } from './dto/update-scheduled-report.dto';
import * as cronParser from 'cron-parser';

@Injectable()
export class ScheduledReportsService {
  constructor(private prisma: PrismaService) {}

  async create(organizationId: string, createDto: CreateScheduledReportDto) {
    // Validate dashboard belongs to organization
    const dashboard = await this.prisma.dashboard.findFirst({
      where: { id: createDto.dashboardId, organizationId },
    });

    if (!dashboard) {
      throw new NotFoundException('Dashboard not found');
    }

    // Calculate next run time from cron expression
    const nextRunAt = this.getNextRunTime(createDto.scheduleCron);

    return this.prisma.scheduledReport.create({
      data: {
        name: createDto.name,
        scheduleCron: createDto.scheduleCron,
        deliveryMethod: createDto.deliveryMethod,
        recipients: createDto.recipients,
        format: createDto.format || 'pdf',
        isActive: createDto.isActive ?? true,
        nextRunAt,
        dashboardId: createDto.dashboardId,
      },
      include: {
        dashboard: { select: { id: true, name: true } },
      },
    });
  }

  async findAll(organizationId: string) {
    return this.prisma.scheduledReport.findMany({
      where: {
        dashboard: { organizationId },
      },
      include: {
        dashboard: { select: { id: true, name: true } },
        executions: {
          take: 5,
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, organizationId: string) {
    const report = await this.prisma.scheduledReport.findFirst({
      where: {
        id,
        dashboard: { organizationId },
      },
      include: {
        dashboard: { select: { id: true, name: true } },
        executions: {
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!report) {
      throw new NotFoundException('Scheduled report not found');
    }

    return report;
  }

  async update(id: string, organizationId: string, updateDto: UpdateScheduledReportDto) {
    await this.findOne(id, organizationId);

    const data: any = { ...updateDto };

    if (updateDto.scheduleCron) {
      data.nextRunAt = this.getNextRunTime(updateDto.scheduleCron);
    }

    return this.prisma.scheduledReport.update({
      where: { id },
      data,
      include: {
        dashboard: { select: { id: true, name: true } },
      },
    });
  }

  async remove(id: string, organizationId: string) {
    await this.findOne(id, organizationId);
    return this.prisma.scheduledReport.delete({ where: { id } });
  }

  async runNow(id: string, organizationId: string) {
    const report = await this.findOne(id, organizationId);

    // Create execution record
    const execution = await this.prisma.reportExecution.create({
      data: {
        reportId: id,
        status: 'pending',
      },
    });

    // In a real implementation, this would trigger the actual report generation
    // For now, we'll simulate success
    const startTime = Date.now();

    await this.prisma.reportExecution.update({
      where: { id: execution.id },
      data: {
        status: 'success',
        executionTime: Date.now() - startTime,
      },
    });

    await this.prisma.scheduledReport.update({
      where: { id },
      data: {
        lastRunAt: new Date(),
        nextRunAt: this.getNextRunTime(report.scheduleCron),
      },
    });

    return { message: 'Report execution started', executionId: execution.id };
  }

  async toggleActive(id: string, organizationId: string) {
    const report = await this.findOne(id, organizationId);

    return this.prisma.scheduledReport.update({
      where: { id },
      data: { isActive: !report.isActive },
    });
  }

  private getNextRunTime(cronExpression: string): Date {
    try {
      const interval = cronParser.parseExpression(cronExpression);
      return interval.next().toDate();
    } catch {
      return new Date(Date.now() + 24 * 60 * 60 * 1000); // Default to 24 hours
    }
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAlertDto } from './dto/create-alert.dto';
import { UpdateAlertDto } from './dto/update-alert.dto';

@Injectable()
export class AlertsService {
  constructor(private prisma: PrismaService) {}

  async create(createDto: CreateAlertDto) {
    return this.prisma.alert.create({
      data: {
        name: createDto.name,
        condition: createDto.condition,
        threshold: createDto.threshold,
        recipients: createDto.recipients,
        isActive: createDto.isActive ?? true,
      },
    });
  }

  async findAll() {
    return this.prisma.alert.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const alert = await this.prisma.alert.findUnique({
      where: { id },
    });

    if (!alert) {
      throw new NotFoundException('Alert not found');
    }

    return alert;
  }

  async update(id: string, updateDto: UpdateAlertDto) {
    await this.findOne(id);

    return this.prisma.alert.update({
      where: { id },
      data: updateDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.alert.delete({ where: { id } });
  }

  async toggleActive(id: string) {
    const alert = await this.findOne(id);

    return this.prisma.alert.update({
      where: { id },
      data: { isActive: !alert.isActive },
    });
  }

  async checkAlert(id: string, currentValue: number) {
    const alert = await this.findOne(id);
    const condition = alert.condition as any;

    let triggered = false;

    switch (condition.operator) {
      case 'gt':
        triggered = currentValue > (alert.threshold || 0);
        break;
      case 'lt':
        triggered = currentValue < (alert.threshold || 0);
        break;
      case 'eq':
        triggered = currentValue === alert.threshold;
        break;
      case 'gte':
        triggered = currentValue >= (alert.threshold || 0);
        break;
      case 'lte':
        triggered = currentValue <= (alert.threshold || 0);
        break;
    }

    if (triggered) {
      await this.prisma.alert.update({
        where: { id },
        data: { lastFiredAt: new Date() },
      });

      // In production, this would send notifications
      return { triggered: true, alert, currentValue };
    }

    return { triggered: false, alert, currentValue };
  }
}

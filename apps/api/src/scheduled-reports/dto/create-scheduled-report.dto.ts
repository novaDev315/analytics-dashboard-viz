import { IsString, IsArray, IsOptional, IsBoolean, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateScheduledReportDto {
  @ApiProperty({ example: 'Weekly Sales Report' })
  @IsString()
  name: string;

  @ApiProperty({ example: '0 9 * * 1', description: 'Cron expression for schedule' })
  @IsString()
  scheduleCron: string;

  @ApiProperty({ example: 'email', enum: ['email', 'slack', 'webhook'] })
  @IsString()
  @IsIn(['email', 'slack', 'webhook'])
  deliveryMethod: string;

  @ApiProperty({ example: ['user@example.com'], description: 'Array of recipients' })
  @IsArray()
  recipients: string[];

  @ApiProperty({ example: 'pdf', enum: ['pdf', 'png', 'csv'] })
  @IsOptional()
  @IsString()
  @IsIn(['pdf', 'png', 'csv'])
  format?: string;

  @ApiProperty({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ example: 'dashboard-uuid' })
  @IsString()
  dashboardId: string;
}

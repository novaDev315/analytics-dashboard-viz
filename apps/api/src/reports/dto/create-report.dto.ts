import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsBoolean, IsOptional, IsObject } from 'class-validator';

export class CreateReportDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  dashboardId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  scheduleCron: string;

  @ApiProperty({ enum: ['email', 'slack', 'webhook'] })
  @IsString()
  @IsNotEmpty()
  deliveryMethod: string;

  @ApiProperty()
  @IsObject()
  @IsNotEmpty()
  recipients: any;

  @ApiProperty({ enum: ['pdf', 'png', 'csv'], default: 'pdf' })
  @IsString()
  @IsOptional()
  format?: string;

  @ApiProperty({ default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

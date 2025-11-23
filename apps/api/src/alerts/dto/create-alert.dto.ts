import { IsString, IsArray, IsOptional, IsBoolean, IsNumber, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAlertDto {
  @ApiProperty({ example: 'High CPU Usage Alert' })
  @IsString()
  name: string;

  @ApiProperty({
    example: { metric: 'cpu_usage', operator: 'gt' },
    description: 'Alert condition configuration',
  })
  @IsObject()
  condition: Record<string, any>;

  @ApiProperty({ example: 80, description: 'Threshold value' })
  @IsOptional()
  @IsNumber()
  threshold?: number;

  @ApiProperty({ example: ['admin@example.com'], description: 'Array of recipient emails' })
  @IsArray()
  recipients: string[];

  @ApiProperty({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsObject } from 'class-validator';

export class ExecuteQueryDto {
  @ApiProperty({ required: false })
  @IsObject()
  @IsOptional()
  parameters?: any;
}

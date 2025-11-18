import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsBoolean, IsNumber, IsObject } from 'class-validator';

export class CreateQueryDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  sqlQuery: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  dataSourceId: string;

  @ApiProperty({ required: false })
  @IsObject()
  @IsOptional()
  parameters?: any;

  @ApiProperty({ required: false, default: 300 })
  @IsNumber()
  @IsOptional()
  cacheDuration?: number;

  @ApiProperty({ required: false, default: false })
  @IsBoolean()
  @IsOptional()
  isPublic?: boolean;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsNumber, IsObject } from 'class-validator';

export class CreateWidgetDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  widgetType: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  dashboardId: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  queryId?: string;

  @ApiProperty()
  @IsObject()
  @IsNotEmpty()
  config: any;

  @ApiProperty()
  @IsObject()
  @IsNotEmpty()
  position: any;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  refreshRate?: number;
}

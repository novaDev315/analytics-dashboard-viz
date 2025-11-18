import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsObject, IsOptional } from 'class-validator';

export class CreateDataSourceDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ enum: ['postgresql', 'mysql', 'sqlserver', 'mongodb', 'bigquery', 'snowflake', 'csv', 'api'] })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty()
  @IsObject()
  @IsNotEmpty()
  connectionConfig: any;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  status?: string;
}

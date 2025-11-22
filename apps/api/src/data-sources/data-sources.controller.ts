import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { DataSourcesService } from './data-sources.service';
import { CreateDataSourceDto } from './dto/create-data-source.dto';
import { UpdateDataSourceDto } from './dto/update-data-source.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('data-sources')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('data-sources')
export class DataSourcesController {
  constructor(private readonly dataSourcesService: DataSourcesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new data source' })
  create(@Request() req, @Body() createDataSourceDto: CreateDataSourceDto) {
    return this.dataSourcesService.create(req.user.organizationId, createDataSourceDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all data sources' })
  findAll(@Request() req) {
    return this.dataSourcesService.findAll(req.user.organizationId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get data source by ID' })
  findOne(@Param('id') id: string, @Request() req) {
    return this.dataSourcesService.findOne(id, req.user.organizationId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update data source' })
  update(@Param('id') id: string, @Request() req, @Body() updateDataSourceDto: UpdateDataSourceDto) {
    return this.dataSourcesService.update(id, req.user.organizationId, updateDataSourceDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete data source' })
  remove(@Param('id') id: string, @Request() req) {
    return this.dataSourcesService.remove(id, req.user.organizationId);
  }

  @Post(':id/test')
  @ApiOperation({ summary: 'Test data source connection' })
  test(@Param('id') id: string, @Request() req) {
    return this.dataSourcesService.testConnection(id, req.user.organizationId);
  }

  @Post('csv')
  @ApiOperation({ summary: 'Upload CSV file as data source' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async uploadCSV(@Request() req, @UploadedFile() file: Express.Multer.File, @Body('name') name: string) {
    return this.dataSourcesService.createFromCSV(req.user.organizationId, file, name);
  }
}

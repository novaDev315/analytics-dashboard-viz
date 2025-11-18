import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { QueriesService } from './queries.service';
import { CreateQueryDto } from './dto/create-query.dto';
import { UpdateQueryDto } from './dto/update-query.dto';
import { ExecuteQueryDto } from './dto/execute-query.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('queries')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('queries')
export class QueriesController {
  constructor(private readonly queriesService: QueriesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new query' })
  create(@Request() req, @Body() createQueryDto: CreateQueryDto) {
    return this.queriesService.create(req.user.id, req.user.organizationId, createQueryDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all queries' })
  findAll(@Request() req) {
    return this.queriesService.findAll(req.user.organizationId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get query by ID' })
  findOne(@Param('id') id: string, @Request() req) {
    return this.queriesService.findOne(id, req.user.organizationId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update query' })
  update(@Param('id') id: string, @Request() req, @Body() updateQueryDto: UpdateQueryDto) {
    return this.queriesService.update(id, req.user.organizationId, updateQueryDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete query' })
  remove(@Param('id') id: string, @Request() req) {
    return this.queriesService.remove(id, req.user.organizationId);
  }

  @Post(':id/execute')
  @ApiOperation({ summary: 'Execute query' })
  execute(@Param('id') id: string, @Request() req, @Body() executeQueryDto?: ExecuteQueryDto) {
    return this.queriesService.execute(id, req.user.organizationId, executeQueryDto);
  }
}

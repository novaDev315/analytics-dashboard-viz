import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardsService } from './dashboards.service';
import { CreateDashboardDto } from './dto/create-dashboard.dto';
import { UpdateDashboardDto } from './dto/update-dashboard.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('dashboards')
@Controller('dashboards')
export class DashboardsController {
  constructor(private readonly dashboardsService: DashboardsService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create a new dashboard' })
  create(@Request() req, @Body() createDashboardDto: CreateDashboardDto) {
    return this.dashboardsService.create(req.user.id, req.user.organizationId, createDashboardDto);
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get all dashboards' })
  findAll(@Request() req) {
    return this.dashboardsService.findAll(req.user.organizationId);
  }

  @Get('shared/:shareToken')
  @ApiOperation({ summary: 'Get dashboard by share token' })
  findByShareToken(@Param('shareToken') shareToken: string) {
    return this.dashboardsService.findByShareToken(shareToken);
  }

  @Get(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get dashboard by ID' })
  findOne(@Param('id') id: string, @Request() req) {
    return this.dashboardsService.findOne(id, req.user.organizationId);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update dashboard' })
  update(@Param('id') id: string, @Request() req, @Body() updateDashboardDto: UpdateDashboardDto) {
    return this.dashboardsService.update(id, req.user.organizationId, updateDashboardDto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Delete dashboard' })
  remove(@Param('id') id: string, @Request() req) {
    return this.dashboardsService.remove(id, req.user.organizationId);
  }

  @Post(':id/share')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Generate share token for dashboard' })
  generateShareToken(@Param('id') id: string, @Request() req) {
    return this.dashboardsService.generateShareToken(id, req.user.organizationId);
  }

  @Delete(':id/share')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Revoke share token for dashboard' })
  revokeShareToken(@Param('id') id: string, @Request() req) {
    return this.dashboardsService.revokeShareToken(id, req.user.organizationId);
  }
}

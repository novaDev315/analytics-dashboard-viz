import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { WidgetsService } from './widgets.service';
import { CreateWidgetDto } from './dto/create-widget.dto';
import { UpdateWidgetDto } from './dto/update-widget.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('widgets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('widgets')
export class WidgetsController {
  constructor(private readonly widgetsService: WidgetsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new widget' })
  create(@Body() createWidgetDto: CreateWidgetDto) {
    return this.widgetsService.create(createWidgetDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all widgets for a dashboard' })
  findAll(@Query('dashboardId') dashboardId: string) {
    return this.widgetsService.findAll(dashboardId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get widget by ID' })
  findOne(@Param('id') id: string) {
    return this.widgetsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update widget' })
  update(@Param('id') id: string, @Body() updateWidgetDto: UpdateWidgetDto) {
    return this.widgetsService.update(id, updateWidgetDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete widget' })
  remove(@Param('id') id: string) {
    return this.widgetsService.remove(id);
  }
}

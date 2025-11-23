import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ScheduledReportsService } from './scheduled-reports.service';
import { CreateScheduledReportDto } from './dto/create-scheduled-report.dto';
import { UpdateScheduledReportDto } from './dto/update-scheduled-report.dto';

@ApiTags('scheduled-reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('scheduled-reports')
export class ScheduledReportsController {
  constructor(private readonly scheduledReportsService: ScheduledReportsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a scheduled report' })
  create(@Request() req, @Body() createDto: CreateScheduledReportDto) {
    return this.scheduledReportsService.create(req.user.organizationId, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all scheduled reports' })
  findAll(@Request() req) {
    return this.scheduledReportsService.findAll(req.user.organizationId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a scheduled report by ID' })
  findOne(@Request() req, @Param('id') id: string) {
    return this.scheduledReportsService.findOne(id, req.user.organizationId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a scheduled report' })
  update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateDto: UpdateScheduledReportDto,
  ) {
    return this.scheduledReportsService.update(id, req.user.organizationId, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a scheduled report' })
  remove(@Request() req, @Param('id') id: string) {
    return this.scheduledReportsService.remove(id, req.user.organizationId);
  }

  @Post(':id/run')
  @ApiOperation({ summary: 'Run a scheduled report immediately' })
  runNow(@Request() req, @Param('id') id: string) {
    return this.scheduledReportsService.runNow(id, req.user.organizationId);
  }

  @Post(':id/toggle')
  @ApiOperation({ summary: 'Toggle scheduled report active status' })
  toggleActive(@Request() req, @Param('id') id: string) {
    return this.scheduledReportsService.toggleActive(id, req.user.organizationId);
  }
}

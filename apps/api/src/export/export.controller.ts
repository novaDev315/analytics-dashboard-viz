import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ExportService } from './export.service';

@ApiTags('export')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('export')
export class ExportController {
  constructor(private readonly exportService: ExportService) {}

  @Post('dashboard/:id/pdf')
  @ApiOperation({ summary: 'Export dashboard to PDF' })
  exportToPDF(@Request() req, @Param('id') id: string) {
    return this.exportService.exportDashboardToPDF(id, req.user.organizationId);
  }

  @Post('dashboard/:id/png')
  @ApiOperation({ summary: 'Export dashboard to PNG' })
  exportToPNG(@Request() req, @Param('id') id: string) {
    return this.exportService.exportDashboardToPNG(id, req.user.organizationId);
  }

  @Post('dashboard/:id/excel')
  @ApiOperation({ summary: 'Export dashboard to Excel' })
  exportToExcel(@Request() req, @Param('id') id: string) {
    return this.exportService.exportDashboardToExcel(id, req.user.organizationId);
  }

  @Post('widget/:id/csv')
  @ApiOperation({ summary: 'Export widget data to CSV' })
  exportWidgetToCSV(@Request() req, @Param('id') id: string) {
    return this.exportService.exportWidgetToCSV(id, req.user.organizationId);
  }

  @Post('query/:id')
  @ApiOperation({ summary: 'Export query results' })
  @ApiQuery({ name: 'format', enum: ['csv', 'json', 'xlsx'], required: false })
  exportQueryResults(
    @Request() req,
    @Param('id') id: string,
    @Query('format') format: 'csv' | 'json' | 'xlsx' = 'csv',
  ) {
    return this.exportService.exportQueryResults(id, req.user.organizationId, format);
  }
}

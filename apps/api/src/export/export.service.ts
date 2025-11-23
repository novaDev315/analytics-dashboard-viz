import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ExportService {
  constructor(private prisma: PrismaService) {}

  async exportDashboardToPDF(dashboardId: string, organizationId: string) {
    const dashboard = await this.getDashboard(dashboardId, organizationId);

    // In production, this would use puppeteer or similar to generate PDF
    // For now, return metadata about what would be exported
    return {
      type: 'pdf',
      dashboardId: dashboard.id,
      dashboardName: dashboard.name,
      widgetCount: dashboard.widgets.length,
      generatedAt: new Date().toISOString(),
      downloadUrl: `/api/export/download/${dashboard.id}.pdf`,
    };
  }

  async exportDashboardToPNG(dashboardId: string, organizationId: string) {
    const dashboard = await this.getDashboard(dashboardId, organizationId);

    return {
      type: 'png',
      dashboardId: dashboard.id,
      dashboardName: dashboard.name,
      widgetCount: dashboard.widgets.length,
      generatedAt: new Date().toISOString(),
      downloadUrl: `/api/export/download/${dashboard.id}.png`,
    };
  }

  async exportWidgetToCSV(widgetId: string, organizationId: string) {
    const widget = await this.prisma.widget.findFirst({
      where: {
        id: widgetId,
        dashboard: { organizationId },
      },
      include: {
        query: true,
        dashboard: { select: { name: true } },
      },
    });

    if (!widget) {
      throw new NotFoundException('Widget not found');
    }

    // In production, this would execute the query and format as CSV
    return {
      type: 'csv',
      widgetId: widget.id,
      widgetType: widget.widgetType,
      dashboardName: widget.dashboard.name,
      generatedAt: new Date().toISOString(),
      downloadUrl: `/api/export/download/widget-${widget.id}.csv`,
    };
  }

  async exportDashboardToExcel(dashboardId: string, organizationId: string) {
    const dashboard = await this.getDashboard(dashboardId, organizationId);

    return {
      type: 'xlsx',
      dashboardId: dashboard.id,
      dashboardName: dashboard.name,
      widgetCount: dashboard.widgets.length,
      generatedAt: new Date().toISOString(),
      downloadUrl: `/api/export/download/${dashboard.id}.xlsx`,
    };
  }

  async exportQueryResults(queryId: string, organizationId: string, format: 'csv' | 'json' | 'xlsx' = 'csv') {
    const query = await this.prisma.query.findFirst({
      where: { id: queryId, organizationId },
    });

    if (!query) {
      throw new NotFoundException('Query not found');
    }

    return {
      type: format,
      queryId: query.id,
      queryName: query.name,
      generatedAt: new Date().toISOString(),
      downloadUrl: `/api/export/download/query-${query.id}.${format}`,
    };
  }

  private async getDashboard(dashboardId: string, organizationId: string) {
    const dashboard = await this.prisma.dashboard.findFirst({
      where: { id: dashboardId, organizationId },
      include: {
        widgets: {
          include: { query: true },
        },
      },
    });

    if (!dashboard) {
      throw new NotFoundException('Dashboard not found');
    }

    return dashboard;
  }
}

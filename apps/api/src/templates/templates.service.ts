import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

// Pre-built dashboard templates
const BUILTIN_TEMPLATES = [
  {
    id: 'sales-overview',
    name: 'Sales Overview',
    description: 'Track sales performance, revenue, and top products',
    category: 'sales',
    thumbnail: '/templates/sales-overview.png',
    widgets: [
      { widgetType: 'metric', config: { title: 'Total Revenue', format: 'currency' }, position: { x: 0, y: 0, w: 3, h: 2 } },
      { widgetType: 'metric', config: { title: 'Orders', format: 'number' }, position: { x: 3, y: 0, w: 3, h: 2 } },
      { widgetType: 'metric', config: { title: 'Avg Order Value', format: 'currency' }, position: { x: 6, y: 0, w: 3, h: 2 } },
      { widgetType: 'metric', config: { title: 'Conversion Rate', format: 'percent' }, position: { x: 9, y: 0, w: 3, h: 2 } },
      { widgetType: 'line', config: { title: 'Revenue Trend', xKey: 'date', yKey: 'revenue' }, position: { x: 0, y: 2, w: 8, h: 4 } },
      { widgetType: 'pie', config: { title: 'Revenue by Category' }, position: { x: 8, y: 2, w: 4, h: 4 } },
      { widgetType: 'bar', config: { title: 'Top Products' }, position: { x: 0, y: 6, w: 6, h: 4 } },
      { widgetType: 'table', config: { title: 'Recent Orders' }, position: { x: 6, y: 6, w: 6, h: 4 } },
    ],
  },
  {
    id: 'marketing-analytics',
    name: 'Marketing Analytics',
    description: 'Monitor campaigns, traffic sources, and user engagement',
    category: 'marketing',
    thumbnail: '/templates/marketing-analytics.png',
    widgets: [
      { widgetType: 'metric', config: { title: 'Total Visitors', format: 'number' }, position: { x: 0, y: 0, w: 3, h: 2 } },
      { widgetType: 'metric', config: { title: 'Page Views', format: 'number' }, position: { x: 3, y: 0, w: 3, h: 2 } },
      { widgetType: 'metric', config: { title: 'Bounce Rate', format: 'percent' }, position: { x: 6, y: 0, w: 3, h: 2 } },
      { widgetType: 'metric', config: { title: 'Avg Session', format: 'duration' }, position: { x: 9, y: 0, w: 3, h: 2 } },
      { widgetType: 'area', config: { title: 'Traffic Over Time' }, position: { x: 0, y: 2, w: 8, h: 4 } },
      { widgetType: 'pie', config: { title: 'Traffic Sources' }, position: { x: 8, y: 2, w: 4, h: 4 } },
      { widgetType: 'bar', config: { title: 'Top Campaigns' }, position: { x: 0, y: 6, w: 6, h: 4 } },
      { widgetType: 'heatmap', config: { title: 'Activity Heatmap' }, position: { x: 6, y: 6, w: 6, h: 4 } },
    ],
  },
  {
    id: 'engineering-metrics',
    name: 'Engineering Metrics',
    description: 'Track deployments, incidents, and system performance',
    category: 'engineering',
    thumbnail: '/templates/engineering-metrics.png',
    widgets: [
      { widgetType: 'metric', config: { title: 'Deployments', format: 'number' }, position: { x: 0, y: 0, w: 3, h: 2 } },
      { widgetType: 'metric', config: { title: 'Uptime', format: 'percent' }, position: { x: 3, y: 0, w: 3, h: 2 } },
      { widgetType: 'metric', config: { title: 'Avg Response Time', format: 'ms' }, position: { x: 6, y: 0, w: 3, h: 2 } },
      { widgetType: 'metric', config: { title: 'Open Incidents', format: 'number' }, position: { x: 9, y: 0, w: 3, h: 2 } },
      { widgetType: 'line', config: { title: 'Response Time Trend' }, position: { x: 0, y: 2, w: 6, h: 4 } },
      { widgetType: 'line', config: { title: 'Error Rate' }, position: { x: 6, y: 2, w: 6, h: 4 } },
      { widgetType: 'bar', config: { title: 'Deployments by Service' }, position: { x: 0, y: 6, w: 6, h: 4 } },
      { widgetType: 'table', config: { title: 'Recent Incidents' }, position: { x: 6, y: 6, w: 6, h: 4 } },
    ],
  },
  {
    id: 'finance-dashboard',
    name: 'Finance Dashboard',
    description: 'Monitor P&L, cash flow, and financial metrics',
    category: 'finance',
    thumbnail: '/templates/finance-dashboard.png',
    widgets: [
      { widgetType: 'metric', config: { title: 'Revenue', format: 'currency' }, position: { x: 0, y: 0, w: 3, h: 2 } },
      { widgetType: 'metric', config: { title: 'Expenses', format: 'currency' }, position: { x: 3, y: 0, w: 3, h: 2 } },
      { widgetType: 'metric', config: { title: 'Profit', format: 'currency' }, position: { x: 6, y: 0, w: 3, h: 2 } },
      { widgetType: 'metric', config: { title: 'Margin', format: 'percent' }, position: { x: 9, y: 0, w: 3, h: 2 } },
      { widgetType: 'bar', config: { title: 'Revenue vs Expenses' }, position: { x: 0, y: 2, w: 6, h: 4 } },
      { widgetType: 'line', config: { title: 'Cash Flow Trend' }, position: { x: 6, y: 2, w: 6, h: 4 } },
      { widgetType: 'pie', config: { title: 'Expense Breakdown' }, position: { x: 0, y: 6, w: 4, h: 4 } },
      { widgetType: 'table', config: { title: 'Recent Transactions' }, position: { x: 4, y: 6, w: 8, h: 4 } },
    ],
  },
  {
    id: 'customer-success',
    name: 'Customer Success',
    description: 'Track NPS, churn, and customer satisfaction metrics',
    category: 'customer',
    thumbnail: '/templates/customer-success.png',
    widgets: [
      { widgetType: 'metric', config: { title: 'NPS Score', format: 'number' }, position: { x: 0, y: 0, w: 3, h: 2 } },
      { widgetType: 'metric', config: { title: 'CSAT', format: 'percent' }, position: { x: 3, y: 0, w: 3, h: 2 } },
      { widgetType: 'metric', config: { title: 'Churn Rate', format: 'percent' }, position: { x: 6, y: 0, w: 3, h: 2 } },
      { widgetType: 'metric', config: { title: 'Active Users', format: 'number' }, position: { x: 9, y: 0, w: 3, h: 2 } },
      { widgetType: 'line', config: { title: 'NPS Over Time' }, position: { x: 0, y: 2, w: 6, h: 4 } },
      { widgetType: 'bar', config: { title: 'Support Tickets by Category' }, position: { x: 6, y: 2, w: 6, h: 4 } },
      { widgetType: 'scatter', config: { title: 'Usage vs Satisfaction' }, position: { x: 0, y: 6, w: 6, h: 4 } },
      { widgetType: 'table', config: { title: 'At-Risk Customers' }, position: { x: 6, y: 6, w: 6, h: 4 } },
    ],
  },
];

@Injectable()
export class TemplatesService {
  constructor(private prisma: PrismaService) {}

  async getBuiltinTemplates() {
    return BUILTIN_TEMPLATES.map(({ widgets, ...template }) => ({
      ...template,
      widgetCount: widgets.length,
      isBuiltin: true,
    }));
  }

  async getTemplateById(templateId: string) {
    const template = BUILTIN_TEMPLATES.find((t) => t.id === templateId);
    if (!template) {
      throw new NotFoundException('Template not found');
    }
    return { ...template, isBuiltin: true };
  }

  async createDashboardFromTemplate(
    templateId: string,
    userId: string,
    organizationId: string,
    name?: string,
  ) {
    const template = await this.getTemplateById(templateId);

    // Create the dashboard
    const dashboard = await this.prisma.dashboard.create({
      data: {
        name: name || template.name,
        description: template.description,
        organizationId,
        createdById: userId,
        layout: { columns: 12 },
      },
    });

    // Create widgets from template
    await this.prisma.widget.createMany({
      data: template.widgets.map((widget) => ({
        dashboardId: dashboard.id,
        widgetType: widget.widgetType,
        config: widget.config,
        position: widget.position,
      })),
    });

    return this.prisma.dashboard.findUnique({
      where: { id: dashboard.id },
      include: { widgets: true },
    });
  }

  async saveAsTemplate(
    dashboardId: string,
    organizationId: string,
    templateData: { name: string; description: string; category: string },
  ) {
    const dashboard = await this.prisma.dashboard.findFirst({
      where: { id: dashboardId, organizationId },
      include: { widgets: true },
    });

    if (!dashboard) {
      throw new NotFoundException('Dashboard not found');
    }

    // In a full implementation, this would save to a custom_templates table
    // For now, return the template structure
    return {
      id: `custom-${dashboard.id}`,
      name: templateData.name,
      description: templateData.description,
      category: templateData.category,
      isBuiltin: false,
      widgetCount: dashboard.widgets.length,
      widgets: dashboard.widgets.map((w) => ({
        widgetType: w.widgetType,
        config: w.config,
        position: w.position,
      })),
    };
  }

  async getTemplatesByCategory(category: string) {
    return BUILTIN_TEMPLATES.filter((t) => t.category === category).map(
      ({ widgets, ...template }) => ({
        ...template,
        widgetCount: widgets.length,
        isBuiltin: true,
      }),
    );
  }

  async getCategories() {
    const categories = [...new Set(BUILTIN_TEMPLATES.map((t) => t.category))];
    return categories.map((cat) => ({
      id: cat,
      name: cat.charAt(0).toUpperCase() + cat.slice(1),
      count: BUILTIN_TEMPLATES.filter((t) => t.category === cat).length,
    }));
  }
}

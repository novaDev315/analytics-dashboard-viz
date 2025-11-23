import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TemplatesService } from './templates.service';

@ApiTags('templates')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('templates')
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all dashboard templates' })
  @ApiQuery({ name: 'category', required: false })
  getTemplates(@Query('category') category?: string) {
    if (category) {
      return this.templatesService.getTemplatesByCategory(category);
    }
    return this.templatesService.getBuiltinTemplates();
  }

  @Get('categories')
  @ApiOperation({ summary: 'Get template categories' })
  getCategories() {
    return this.templatesService.getCategories();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a template by ID' })
  getTemplate(@Param('id') id: string) {
    return this.templatesService.getTemplateById(id);
  }

  @Post(':id/create')
  @ApiOperation({ summary: 'Create dashboard from template' })
  createFromTemplate(
    @Request() req,
    @Param('id') id: string,
    @Body('name') name?: string,
  ) {
    return this.templatesService.createDashboardFromTemplate(
      id,
      req.user.id,
      req.user.organizationId,
      name,
    );
  }

  @Post('save')
  @ApiOperation({ summary: 'Save dashboard as template' })
  saveAsTemplate(
    @Request() req,
    @Body() body: { dashboardId: string; name: string; description: string; category: string },
  ) {
    return this.templatesService.saveAsTemplate(
      body.dashboardId,
      req.user.organizationId,
      { name: body.name, description: body.description, category: body.category },
    );
  }
}

import { Controller, Get, Post, Body, Delete, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('comments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('dashboards/:dashboardId/comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a comment on a dashboard' })
  create(
    @Request() req,
    @Param('dashboardId') dashboardId: string,
    @Body() createCommentDto: CreateCommentDto
  ) {
    return this.commentsService.create(req.user.id, dashboardId, createCommentDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all comments for a dashboard' })
  findByDashboard(@Param('dashboardId') dashboardId: string) {
    return this.commentsService.findByDashboard(dashboardId);
  }
}

@Controller('comments')
@UseGuards(JwtAuthGuard)
export class CommentsDeleteController {
  constructor(private readonly commentsService: CommentsService) {}

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a comment' })
  remove(@Param('id') id: string, @Request() req) {
    return this.commentsService.remove(id, req.user.id);
  }
}

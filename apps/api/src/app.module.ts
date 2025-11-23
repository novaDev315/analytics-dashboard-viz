import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { DataSourcesModule } from './data-sources/data-sources.module';
import { QueriesModule } from './queries/queries.module';
import { DashboardsModule } from './dashboards/dashboards.module';
import { WidgetsModule } from './widgets/widgets.module';
import { ReportsModule } from './reports/reports.module';
import { CommentsModule } from './comments/comments.module';
import { WebSocketsModule } from './websockets/websockets.module';
import { ScheduledReportsModule } from './scheduled-reports/scheduled-reports.module';
import { AlertsModule } from './alerts/alerts.module';
import { ExportModule } from './export/export.module';
import { TemplatesModule } from './templates/templates.module';
import { PrismaModule } from './common/prisma/prisma.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    PrismaModule,
    AuthModule,
    UsersModule,
    DataSourcesModule,
    QueriesModule,
    DashboardsModule,
    WidgetsModule,
    ReportsModule,
    CommentsModule,
    WebSocketsModule,
    ScheduledReportsModule,
    AlertsModule,
    ExportModule,
    TemplatesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

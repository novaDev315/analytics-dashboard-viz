import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class DashboardGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger = new Logger('DashboardGateway');

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('joinDashboard')
  handleJoinDashboard(
    @MessageBody() data: { dashboardId: string },
    @ConnectedSocket() client: Socket,
  ) {
    client.join(`dashboard:${data.dashboardId}`);
    this.logger.log(`Client ${client.id} joined dashboard ${data.dashboardId}`);
    return { event: 'joined', dashboardId: data.dashboardId };
  }

  @SubscribeMessage('leaveDashboard')
  handleLeaveDashboard(
    @MessageBody() data: { dashboardId: string },
    @ConnectedSocket() client: Socket,
  ) {
    client.leave(`dashboard:${data.dashboardId}`);
    this.logger.log(`Client ${client.id} left dashboard ${data.dashboardId}`);
    return { event: 'left', dashboardId: data.dashboardId };
  }

  // Emit dashboard update to all connected clients
  emitDashboardUpdate(dashboardId: string, data: any) {
    this.server.to(`dashboard:${dashboardId}`).emit('dashboardUpdate', data);
  }

  // Emit widget update
  emitWidgetUpdate(dashboardId: string, widgetId: string, data: any) {
    this.server.to(`dashboard:${dashboardId}`).emit('widgetUpdate', {
      widgetId,
      data,
    });
  }

  // Emit query result update
  emitQueryUpdate(queryId: string, data: any) {
    this.server.emit('queryUpdate', {
      queryId,
      data,
    });
  }

  // Emit comment added
  emitCommentAdded(dashboardId: string, comment: any) {
    this.server.to(`dashboard:${dashboardId}`).emit('commentAdded', comment);
  }

  // Emit user presence (who's viewing the dashboard)
  emitUserPresence(dashboardId: string, users: any[]) {
    this.server.to(`dashboard:${dashboardId}`).emit('userPresence', users);
  }
}

import { Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { CurrentUser, type JwtUserPayload } from '../../common/decorators/current-user.decorator';
import {
  ApiErrorNotFound,
  ApiErrorUnauthorized,
  ApiOkEnvelope,
} from '../../common/swagger/api-envelope.decorators';
import {
  MarkAllReadDataDto,
  NotificationResponseDto,
  PaginatedNotificationsDataDto,
  UnreadCountDataDto,
} from '../../common/swagger/dto/responses/notification.response.dto';

@ApiTags('notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get('unread-count')
  @ApiOperation({ summary: 'Unread notification count' })
  @ApiOkEnvelope(UnreadCountDataDto)
  @ApiErrorUnauthorized()
  unread(@CurrentUser() user: JwtUserPayload) {
    return this.notificationsService.unreadCount(user.userId);
  }

  @Get()
  @ApiOperation({ summary: 'List notifications (newest first)' })
  @ApiOkEnvelope(PaginatedNotificationsDataDto)
  @ApiErrorUnauthorized()
  list(
    @CurrentUser() user: JwtUserPayload,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.notificationsService.list(
      user.userId,
      page ? Number(page) : 1,
      limit ? Number(limit) : 20,
    );
  }

  @Patch('read-all')
  @ApiOperation({ summary: 'Mark all as read' })
  @ApiOkEnvelope(MarkAllReadDataDto)
  @ApiErrorUnauthorized()
  markAll(@CurrentUser() user: JwtUserPayload) {
    return this.notificationsService.markAllRead(user.userId);
  }

  @Patch(':id/read')
  @ApiParam({ name: 'id' })
  @ApiOperation({ summary: 'Mark one notification as read' })
  @ApiOkEnvelope(NotificationResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorNotFound()
  markRead(
    @CurrentUser() user: JwtUserPayload,
    @Param('id') id: string,
  ) {
    return this.notificationsService.markRead(user.userId, id);
  }
}

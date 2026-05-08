import { ApiProperty } from '@nestjs/swagger';
import { NotificationType } from '../../../../modules/notifications/schemas/notification.schema';

export class NotificationResponseDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  _id: string;

  @ApiProperty()
  userId: string;

  @ApiProperty({ enum: NotificationType })
  type: NotificationType;

  @ApiProperty()
  title: string;

  @ApiProperty()
  body: string;

  @ApiProperty({ type: 'object', additionalProperties: true })
  data: Record<string, unknown>;

  @ApiProperty()
  isRead: boolean;

  @ApiProperty({ required: false })
  readAt?: string;

  @ApiProperty()
  createdAt: string;

  @ApiProperty()
  updatedAt: string;
}

export class PaginatedNotificationsDataDto {
  @ApiProperty({ type: [NotificationResponseDto] })
  data: NotificationResponseDto[];

  @ApiProperty()
  total: number;

  @ApiProperty()
  page: number;

  @ApiProperty()
  limit: number;
}

export class UnreadCountDataDto {
  @ApiProperty({ example: 3 })
  count: number;
}

export class MarkAllReadDataDto {
  @ApiProperty({ example: true })
  updated: boolean;
}

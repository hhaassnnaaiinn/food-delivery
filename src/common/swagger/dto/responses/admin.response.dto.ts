import { ApiProperty } from '@nestjs/swagger';
import { OrderResponseDto } from './order.response.dto';

export class AdminStatsDataDto {
  @ApiProperty()
  totalUsers: number;

  @ApiProperty()
  totalRestaurants: number;

  @ApiProperty()
  totalOrders: number;

  /** Sum of paid order totals (paisa) */
  @ApiProperty()
  totalRevenue: number;
}

export class PaginatedAdminOrdersDataDto {
  @ApiProperty({ type: [OrderResponseDto] })
  data: OrderResponseDto[];

  @ApiProperty()
  total: number;

  @ApiProperty()
  page: number;

  @ApiProperty()
  limit: number;
}

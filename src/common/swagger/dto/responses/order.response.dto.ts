import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '../../../../modules/orders/schemas/order.schema';

export class OrderItemSnapResponseDto {
  @ApiProperty()
  menuItemId: string;

  @ApiProperty()
  menuItemName: string;

  @ApiProperty()
  basePrice: number;

  @ApiProperty()
  quantity: number;

  @ApiProperty({ type: 'array', items: { type: 'object' } })
  selectedOptions: Array<{
    groupName: string;
    choice: string;
    additionalPrice: number;
  }>;

  @ApiProperty()
  itemTotal: number;
}

export class DeliveryAddressSnapResponseDto {
  @ApiProperty()
  street: string;

  @ApiProperty()
  city: string;

  @ApiProperty()
  lat: number;

  @ApiProperty()
  lng: number;
}

export class StatusHistoryEntryResponseDto {
  @ApiProperty()
  status: string;

  @ApiProperty()
  timestamp: string;

  @ApiPropertyOptional()
  note?: string;
}

export class OrderResponseDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  _id: string;

  @ApiProperty({ example: 'ORD-20260509-ABC12' })
  orderNumber: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  restaurantId: string;

  @ApiProperty({ type: [OrderItemSnapResponseDto] })
  items: OrderItemSnapResponseDto[];

  @ApiProperty({ type: DeliveryAddressSnapResponseDto })
  deliveryAddress: DeliveryAddressSnapResponseDto;

  @ApiProperty()
  subtotal: number;

  @ApiProperty()
  deliveryFee: number;

  @ApiProperty()
  taxes: number;

  @ApiProperty()
  total: number;

  @ApiProperty({ enum: PaymentMethod })
  paymentMethod: PaymentMethod;

  @ApiProperty({ enum: PaymentStatus })
  paymentStatus: PaymentStatus;

  @ApiProperty({ enum: OrderStatus })
  status: OrderStatus;

  @ApiProperty({ type: [StatusHistoryEntryResponseDto] })
  statusHistory: StatusHistoryEntryResponseDto[];

  @ApiPropertyOptional()
  estimatedDeliveryTime?: string;

  @ApiPropertyOptional()
  actualDeliveryTime?: string;

  @ApiPropertyOptional()
  cancelReason?: string;

  @ApiProperty()
  createdAt: string;

  @ApiProperty()
  updatedAt: string;
}

export class OrderTrackResponseDto {
  @ApiProperty({ enum: OrderStatus })
  status: OrderStatus;

  @ApiPropertyOptional()
  estimatedDeliveryTime?: string;

  @ApiProperty()
  orderNumber: string;
}

export class PaginatedOrdersDataDto {
  @ApiProperty({ type: [OrderResponseDto] })
  data: OrderResponseDto[];

  @ApiProperty()
  total: number;

  @ApiProperty()
  page: number;

  @ApiProperty()
  limit: number;
}

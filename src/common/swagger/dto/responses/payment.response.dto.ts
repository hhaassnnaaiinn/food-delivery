import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PayMethod, PayStatus } from '../../../../modules/payments/schemas/payment.schema';

export class PaymentResponseDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  _id: string;

  @ApiProperty()
  orderId: string;

  @ApiProperty()
  userId: string;

  @ApiProperty({ description: 'Amount in paisa' })
  amount: number;

  @ApiProperty({ enum: PayMethod })
  method: PayMethod;

  @ApiProperty({ enum: PayStatus })
  status: PayStatus;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  transactionId: string;

  @ApiPropertyOptional()
  processedAt?: string;

  @ApiProperty()
  createdAt: string;

  @ApiProperty()
  updatedAt: string;
}

export class PaginatedPaymentsDataDto {
  @ApiProperty({ type: [PaymentResponseDto] })
  data: PaymentResponseDto[];

  @ApiProperty()
  total: number;

  @ApiProperty()
  page: number;

  @ApiProperty()
  limit: number;
}

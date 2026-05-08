import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CartStatus } from '../../../../modules/cart/schemas/cart.schema';

export class CartSelectedOptionResponseDto {
  @ApiProperty()
  groupName: string;

  @ApiProperty()
  choice: string;

  @ApiProperty({ description: 'Additional paisa' })
  additionalPrice: number;
}

export class CartLineResponseDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  _id: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439012' })
  menuItemId: string;

  @ApiProperty()
  menuItemName: string;

  @ApiProperty({ description: 'Base price paisa' })
  basePrice: number;

  @ApiProperty()
  quantity: number;

  @ApiProperty({ type: [CartSelectedOptionResponseDto] })
  selectedOptions: CartSelectedOptionResponseDto[];

  @ApiProperty({ description: 'Line total paisa' })
  itemTotal: number;
}

export class CartResponseDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  _id: string;

  @ApiProperty()
  userId: string;

  @ApiPropertyOptional({ example: '507f1f77bcf86cd799439012' })
  restaurantId?: string;

  @ApiProperty({ type: [CartLineResponseDto] })
  items: CartLineResponseDto[];

  @ApiProperty({ description: 'Paisa' })
  subtotal: number;

  @ApiProperty({ description: 'Paisa' })
  deliveryFee: number;

  @ApiProperty({ description: 'Paisa' })
  taxes: number;

  @ApiProperty({ description: 'Paisa' })
  total: number;

  @ApiProperty()
  expiresAt: string;

  @ApiProperty({ enum: CartStatus })
  status: CartStatus;

  @ApiProperty()
  createdAt: string;

  @ApiProperty()
  updatedAt: string;
}

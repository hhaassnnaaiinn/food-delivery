import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RestaurantStatus } from '../../../../modules/restaurants/schemas/restaurant.schema';

export class RestaurantRatingResponseDto {
  @ApiProperty({ example: 4.5 })
  avg: number;

  @ApiProperty({ example: 120 })
  count: number;
}

export class RestaurantResponseDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  _id: string;

  @ApiProperty()
  name: string;

  @ApiPropertyOptional()
  description?: string;

  @ApiProperty({ type: [String], example: ['Pakistani', 'BBQ'] })
  cuisineTypes: string[];

  @ApiProperty()
  city: string;

  @ApiProperty()
  address: string;

  @ApiProperty({
    example: { type: 'Point', coordinates: [67.0299, 24.8138] },
  })
  location: { type: 'Point'; coordinates: [number, number] };

  @ApiPropertyOptional()
  coverImage?: string;

  @ApiPropertyOptional()
  logoImage?: string;

  @ApiProperty({ type: RestaurantRatingResponseDto })
  rating: RestaurantRatingResponseDto;

  @ApiProperty()
  isOpen: boolean;

  @ApiProperty({
    example: { mon: { open: '11:00', close: '23:00' } },
    type: 'object',
    additionalProperties: true,
  })
  openingHours: Record<string, { open: string; close: string }>;

  /** Paisa */
  @ApiProperty({ example: 50000 })
  minimumOrder: number;

  /** Paisa */
  @ApiProperty({ example: 15000 })
  deliveryFee: number;

  @ApiProperty({ example: 40, description: 'Minutes' })
  estimatedDeliveryTime: number;

  @ApiProperty({ example: '507f1f77bcf86cd799439012' })
  ownerId: string;

  @ApiProperty({ enum: RestaurantStatus })
  status: RestaurantStatus;

  @ApiProperty()
  createdAt: string;

  @ApiProperty()
  updatedAt: string;
}

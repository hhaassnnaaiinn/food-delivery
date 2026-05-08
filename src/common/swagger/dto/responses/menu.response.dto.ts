import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class MenuItemLeanResponseDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  _id: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439012' })
  categoryId: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439013' })
  restaurantId: string;

  @ApiProperty()
  name: string;

  @ApiPropertyOptional()
  description?: string;

  @ApiProperty({ description: 'Base price in paisa', example: 120000 })
  price: number;

  @ApiPropertyOptional()
  imageUrl?: string;

  @ApiProperty()
  isAvailable: boolean;

  @ApiPropertyOptional()
  calories?: number;

  @ApiProperty({ type: [String] })
  dietaryTags: string[];

  @ApiProperty({
    type: 'array',
    items: {
      type: 'object',
      properties: {
        groupName: { type: 'string' },
        isRequired: { type: 'boolean' },
        choices: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              price: { type: 'number', description: 'Additional paisa' },
            },
          },
        },
      },
    },
  })
  options: Array<{
    groupName: string;
    isRequired: boolean;
    choices: Array<{ name: string; price: number }>;
  }>;

  @ApiProperty()
  createdAt: string;

  @ApiProperty()
  updatedAt: string;
}

export class MenuCategoryGroupedResponseDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  _id: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439012' })
  restaurantId: string;

  @ApiProperty()
  name: string;

  @ApiPropertyOptional()
  description?: string;

  @ApiProperty()
  displayOrder: number;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty({ type: [MenuItemLeanResponseDto] })
  items: MenuItemLeanResponseDto[];

  @ApiProperty()
  createdAt: string;

  @ApiProperty()
  updatedAt: string;
}

export class MenuGroupedApiResponseDto {
  @ApiProperty({
    example: { id: '...', name: 'Spice Hub', city: 'Karachi' },
  })
  restaurant: { id: string; name: string; city: string };

  @ApiProperty({ type: [MenuCategoryGroupedResponseDto] })
  categories: MenuCategoryGroupedResponseDto[];
}

export class MenuCategoryResponseDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  _id: string;

  @ApiProperty()
  restaurantId: string;

  @ApiProperty()
  name: string;

  @ApiPropertyOptional()
  description?: string;

  @ApiProperty()
  displayOrder: number;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  createdAt: string;

  @ApiProperty()
  updatedAt: string;
}

export class MenuItemResponseDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  _id: string;

  @ApiProperty()
  categoryId: string;

  @ApiProperty()
  restaurantId: string;

  @ApiProperty()
  name: string;

  @ApiPropertyOptional()
  description?: string;

  @ApiProperty({ description: 'Paisa' })
  price: number;

  @ApiPropertyOptional()
  imageUrl?: string;

  @ApiProperty()
  isAvailable: boolean;

  @ApiPropertyOptional()
  calories?: number;

  @ApiProperty({ type: [String] })
  dietaryTags: string[];

  @ApiProperty({ type: 'array', items: { type: 'object' } })
  options: unknown[];

  @ApiProperty()
  createdAt: string;

  @ApiProperty()
  updatedAt: string;
}

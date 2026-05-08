import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  Min,
} from 'class-validator';

export class CreateRestaurantDto {
  @ApiProperty({ example: 'Spice Hub' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ApiProperty({ example: ['Pakistani', 'BBQ'], type: [String] })
  @IsArray()
  @IsString({ each: true })
  cuisineTypes: string[];

  @ApiProperty({ example: 'Karachi' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  city: string;

  @ApiProperty()
  @IsString()
  @MinLength(5)
  @MaxLength(300)
  address: string;

  @ApiProperty({
    description: 'GeoJSON Point [lng, lat]',
    example: [67.0011, 24.8607],
  })
  @IsArray()
  @IsNumber({}, { each: true })
  coordinates: [number, number];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  coverImage?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  logoImage?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isOpen?: boolean;

  @ApiPropertyOptional({
    description: 'Opening hours by weekday key e.g. mon',
    example: { mon: { open: '10:00', close: '23:00' } },
  })
  @IsOptional()
  @IsObject()
  openingHours?: Record<string, { open: string; close: string }>;

  @ApiPropertyOptional({ description: 'Minimum order in paisa', default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minimumOrder?: number;

  @ApiPropertyOptional({ description: 'Delivery fee in paisa', default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  deliveryFee?: number;

  @ApiPropertyOptional({ description: 'ETA minutes', default: 45 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  estimatedDeliveryTime?: number;
}

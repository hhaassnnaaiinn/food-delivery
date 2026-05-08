import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class OptionChoiceDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty({ description: 'Additional price in paisa', default: 0 })
  @IsNumber()
  @Min(0)
  price: number;
}

export class ItemOptionGroupDto {
  @ApiProperty()
  @IsString()
  groupName: string;

  @ApiProperty({ default: false })
  @IsBoolean()
  isRequired: boolean;

  @ApiProperty({ type: [OptionChoiceDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OptionChoiceDto)
  choices: OptionChoiceDto[];
}

export class CreateMenuItemDto {
  @ApiProperty()
  @IsString()
  categoryId: string;

  @ApiProperty()
  @IsString()
  restaurantId: string;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Base price in paisa' })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  calories?: number;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dietaryTags?: string[];

  @ApiPropertyOptional({ type: [ItemOptionGroupDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemOptionGroupDto)
  options?: ItemOptionGroupDto[];
}

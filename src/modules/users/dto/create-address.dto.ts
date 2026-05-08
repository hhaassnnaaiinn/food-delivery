import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateAddressDto {
  @ApiProperty({ example: 'Home' })
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  label: string;

  @ApiProperty({ example: 'Block 5, Street 12' })
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  street: string;

  @ApiProperty({ example: 'Karachi' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  city: string;

  @ApiProperty({ example: 24.8607 })
  @IsNumber()
  lat: number;

  @ApiProperty({ example: 67.0011 })
  @IsNumber()
  lng: number;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}

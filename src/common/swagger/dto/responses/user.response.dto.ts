import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UserAddressResponseDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  _id: string;

  @ApiProperty()
  label: string;

  @ApiProperty()
  street: string;

  @ApiProperty()
  city: string;

  @ApiProperty()
  lat: number;

  @ApiProperty()
  lng: number;

  @ApiProperty()
  isDefault: boolean;
}

export class NotificationPrefsResponseDto {
  @ApiProperty()
  push: boolean;

  @ApiProperty()
  email: boolean;

  @ApiProperty()
  sms: boolean;
}

export class UserProfileResponseDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  _id: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439012' })
  userId: string;

  @ApiProperty()
  fullName: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  phone: string;

  @ApiPropertyOptional()
  avatarUrl?: string;

  @ApiProperty({ type: [UserAddressResponseDto] })
  addresses: UserAddressResponseDto[];

  @ApiPropertyOptional({ example: '507f1f77bcf86cd799439011' })
  defaultAddressId?: string;

  @ApiProperty({ type: NotificationPrefsResponseDto })
  notificationPrefs: NotificationPrefsResponseDto;

  @ApiProperty()
  createdAt: string;

  @ApiProperty()
  updatedAt: string;
}

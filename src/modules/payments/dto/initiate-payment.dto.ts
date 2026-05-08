import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString } from 'class-validator';
import { PayMethod } from '../schemas/payment.schema';

export class InitiatePaymentDto {
  @ApiProperty()
  @IsString()
  orderId: string;

  @ApiProperty({ enum: PayMethod })
  @IsEnum(PayMethod)
  method: PayMethod;
}

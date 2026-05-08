import { ApiProperty } from '@nestjs/swagger';

/** Shape returned by {@link GlobalExceptionFilter} */
export class ErrorEnvelopeDto {
  @ApiProperty({ example: false })
  success: boolean;

  @ApiProperty({ example: 400 })
  statusCode: number;

  @ApiProperty({ example: '2026-05-09T12:00:00.000Z' })
  timestamp: string;

  @ApiProperty({ example: '/api/v1/cart/items' })
  path: string;

  @ApiProperty({
    oneOf: [
      { type: 'string', example: 'Bad Request' },
      { type: 'array', items: { type: 'string' } },
    ],
  })
  message: string | string[];
}

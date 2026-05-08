import { ApiProperty } from '@nestjs/swagger';

/** Outer shape added by {@link ResponseInterceptor} on every success response */
export class SuccessEnvelopeDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 200, description: 'HTTP status of the inner request' })
  statusCode: number;

  @ApiProperty({ example: '2026-05-09T12:00:00.000Z' })
  timestamp: string;
}

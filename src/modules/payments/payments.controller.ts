import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';
import { CurrentUser, type JwtUserPayload } from '../../common/decorators/current-user.decorator';
import { PaginationQueryDto } from '../orders/dto/pagination-query.dto';
import {
  ApiCreatedEnvelope,
  ApiErrorBadRequest,
  ApiErrorConflict,
  ApiErrorForbidden,
  ApiErrorNotFound,
  ApiErrorUnauthorized,
  ApiOkEnvelope,
} from '../../common/swagger/api-envelope.decorators';
import {
  PaginatedPaymentsDataDto,
  PaymentResponseDto,
} from '../../common/swagger/dto/responses/payment.response.dto';

@ApiTags('payments')
@ApiBearerAuth()
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('initiate')
  @ApiOperation({
    summary: 'Initiate mock payment',
    description:
      'COD → pending. Card → ~1s then completed + order `paid`. Wallet → deducts mock balance or fails.',
  })
  @ApiCreatedEnvelope(PaymentResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorForbidden()
  @ApiErrorNotFound()
  @ApiErrorBadRequest()
  @ApiErrorConflict()
  initiate(
    @CurrentUser() user: JwtUserPayload,
    @Body() dto: InitiatePaymentDto,
  ) {
    return this.paymentsService.initiate(user.userId, dto);
  }

  @Get('history')
  @ApiOperation({ summary: 'My payment history' })
  @ApiOkEnvelope(PaginatedPaymentsDataDto)
  @ApiErrorUnauthorized()
  history(
    @CurrentUser() user: JwtUserPayload,
    @Query() q: PaginationQueryDto,
  ) {
    return this.paymentsService.history(
      user.userId,
      q.page ?? 1,
      q.limit ?? 20,
    );
  }

  @Get(':id')
  @ApiParam({ name: 'id' })
  @ApiOperation({ summary: 'Payment detail' })
  @ApiOkEnvelope(PaymentResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorForbidden()
  @ApiErrorNotFound()
  @ApiErrorBadRequest()
  findOne(@CurrentUser() user: JwtUserPayload, @Param('id') id: string) {
    return this.paymentsService.findOne(user.userId, id);
  }
}

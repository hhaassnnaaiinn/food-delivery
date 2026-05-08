import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { PlaceOrderDto } from './dto/place-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { CancelOrderDto } from './dto/cancel-order.dto';
import { PaginationQueryDto } from './dto/pagination-query.dto';
import { CurrentUser, type JwtUserPayload } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../auth/schemas/user-auth.schema';
import {
  ApiCreatedEnvelope,
  ApiErrorBadRequest,
  ApiErrorForbidden,
  ApiErrorNotFound,
  ApiErrorUnauthorized,
  ApiOkEnvelope,
} from '../../common/swagger/api-envelope.decorators';
import {
  OrderResponseDto,
  OrderTrackResponseDto,
  PaginatedOrdersDataDto,
} from '../../common/swagger/dto/responses/order.response.dto';

@ApiTags('orders')
@ApiBearerAuth()
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Place order from current cart' })
  @ApiCreatedEnvelope(OrderResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorBadRequest()
  place(@CurrentUser() user: JwtUserPayload, @Body() dto: PlaceOrderDto) {
    return this.ordersService.place(user.userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'My orders (paginated)' })
  @ApiOkEnvelope(PaginatedOrdersDataDto)
  @ApiErrorUnauthorized()
  listMine(
    @CurrentUser() user: JwtUserPayload,
    @Query() q: PaginationQueryDto,
  ) {
    return this.ordersService.listMine(
      user.userId,
      q.page ?? 1,
      q.limit ?? 10,
    );
  }

  @Get(':id/track')
  @ApiParam({ name: 'id' })
  @ApiOperation({ summary: 'Track order status' })
  @ApiOkEnvelope(OrderTrackResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorForbidden()
  @ApiErrorNotFound()
  @ApiErrorBadRequest()
  track(@CurrentUser() user: JwtUserPayload, @Param('id') id: string) {
    return this.ordersService.track(id, user.userId);
  }

  @Get(':id')
  @ApiParam({ name: 'id' })
  @ApiOperation({ summary: 'Order detail' })
  @ApiOkEnvelope(OrderResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorForbidden()
  @ApiErrorNotFound()
  @ApiErrorBadRequest()
  findOne(@CurrentUser() user: JwtUserPayload, @Param('id') id: string) {
    return this.ordersService.findOneForUser(id, user.userId);
  }

  @Patch(':id/cancel')
  @ApiParam({ name: 'id' })
  @ApiOperation({ summary: 'Cancel order (pending or confirmed only)' })
  @ApiOkEnvelope(OrderResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorForbidden()
  @ApiErrorNotFound()
  @ApiErrorBadRequest()
  cancel(
    @CurrentUser() user: JwtUserPayload,
    @Param('id') id: string,
    @Body() dto: CancelOrderDto,
  ) {
    return this.ordersService.cancel(id, user.userId, dto);
  }

  @Patch(':id/status')
  @Roles(UserRole.RESTAURANT_OWNER, UserRole.ADMIN)
  @ApiParam({ name: 'id' })
  @ApiOperation({
    summary: 'Advance order status',
    description: 'Restaurant owner (for their restaurant) or admin. Linear state machine; no `cancelled` here.',
  })
  @ApiOkEnvelope(OrderResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorForbidden()
  @ApiErrorNotFound()
  @ApiErrorBadRequest()
  updateStatus(
    @CurrentUser() user: JwtUserPayload,
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateStatus(
      id,
      dto,
      user.userId,
      user.role,
    );
  }
}

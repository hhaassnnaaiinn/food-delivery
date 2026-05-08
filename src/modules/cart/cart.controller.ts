import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { CartService } from './cart.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { CurrentUser, type JwtUserPayload } from '../../common/decorators/current-user.decorator';
import {
  ApiCreatedEnvelope,
  ApiErrorBadRequest,
  ApiErrorNotFound,
  ApiErrorUnauthorized,
  ApiOkEnvelope,
  ApiOkEnvelopeNullable,
} from '../../common/swagger/api-envelope.decorators';
import { CartResponseDto } from '../../common/swagger/dto/responses/cart.response.dto';

@ApiTags('cart')
@ApiBearerAuth()
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  @ApiOperation({
    summary: 'Get active cart',
    description: '`data` is `null` when there is no non-expired active cart.',
  })
  @ApiOkEnvelopeNullable(CartResponseDto)
  @ApiErrorUnauthorized()
  async getCart(@CurrentUser() user: JwtUserPayload) {
    return this.cartService.getActiveCart(user.userId);
  }

  @Post()
  @ApiOperation({ summary: 'Create or return active cart' })
  @ApiCreatedEnvelope(CartResponseDto)
  @ApiErrorUnauthorized()
  create(@CurrentUser() user: JwtUserPayload) {
    return this.cartService.createOrGet(user.userId);
  }

  @Post('items')
  @ApiOperation({ summary: 'Add line item (single-restaurant rule enforced)' })
  @ApiCreatedEnvelope(CartResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorNotFound()
  @ApiErrorBadRequest()
  addItem(
    @CurrentUser() user: JwtUserPayload,
    @Body() dto: AddCartItemDto,
  ) {
    return this.cartService.addItem(user.userId, dto);
  }

  @Patch('items/:itemId')
  @ApiParam({ name: 'itemId', description: 'Cart line id' })
  @ApiOperation({ summary: 'Update line quantity' })
  @ApiOkEnvelope(CartResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorNotFound()
  @ApiErrorBadRequest()
  updateItem(
    @CurrentUser() user: JwtUserPayload,
    @Param('itemId') itemId: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateItemQuantity(user.userId, itemId, dto);
  }

  @Delete('items/:itemId')
  @ApiParam({ name: 'itemId' })
  @ApiOperation({ summary: 'Remove line item' })
  @ApiOkEnvelope(CartResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorNotFound()
  @ApiErrorBadRequest()
  removeItem(
    @CurrentUser() user: JwtUserPayload,
    @Param('itemId') itemId: string,
  ) {
    return this.cartService.removeItem(user.userId, itemId);
  }

  @Delete()
  @ApiOperation({ summary: 'Clear cart' })
  @ApiOkEnvelope(CartResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorNotFound()
  clear(@CurrentUser() user: JwtUserPayload) {
    return this.cartService.clear(user.userId);
  }
}

import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { RestaurantsService } from './restaurants.service';
import { ListRestaurantsDto } from './dto/list-restaurants.dto';
import { SearchRestaurantsDto } from './dto/search-restaurants.dto';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';
import { Public } from '../../common/decorators/public.decorator';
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
  ApiOkEnvelopeArray,
} from '../../common/swagger/api-envelope.decorators';
import { MenuGroupedApiResponseDto } from '../../common/swagger/dto/responses/menu.response.dto';
import { RestaurantResponseDto } from '../../common/swagger/dto/responses/restaurant.response.dto';

@ApiTags('restaurants')
@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List active restaurants' })
  @ApiOkEnvelopeArray(RestaurantResponseDto)
  findAll(@Query() query: ListRestaurantsDto) {
    return this.restaurantsService.listActive(query);
  }

  @Public()
  @Get('search')
  @ApiOperation({ summary: 'Text search restaurants (optional city filter)' })
  @ApiOkEnvelopeArray(RestaurantResponseDto)
  search(@Query() query: SearchRestaurantsDto) {
    return this.restaurantsService.search(query);
  }

  @Public()
  @Get(':id')
  @ApiParam({ name: 'id' })
  @ApiOperation({ summary: 'Get active restaurant by id' })
  @ApiOkEnvelope(RestaurantResponseDto)
  @ApiErrorNotFound()
  @ApiErrorBadRequest()
  findOne(@Param('id') id: string) {
    return this.restaurantsService.findOne(id);
  }

  @Public()
  @Get(':restaurantId/menu')
  @ApiParam({ name: 'restaurantId' })
  @ApiOperation({ summary: 'Full menu grouped by category' })
  @ApiOkEnvelope(MenuGroupedApiResponseDto)
  @ApiErrorNotFound()
  @ApiErrorBadRequest()
  getMenu(@Param('restaurantId') restaurantId: string) {
    return this.restaurantsService.getMenu(restaurantId);
  }

  @Post()
  @ApiBearerAuth()
  @Roles(UserRole.RESTAURANT_OWNER)
  @ApiOperation({
    summary: 'Create restaurant',
    description: 'Requires `restaurant_owner` role. Status starts as `pending` until admin approves.',
  })
  @ApiCreatedEnvelope(RestaurantResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorForbidden()
  @ApiErrorBadRequest()
  create(
    @CurrentUser() user: JwtUserPayload,
    @Body() dto: CreateRestaurantDto,
  ) {
    return this.restaurantsService.create(dto, user.userId);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles(UserRole.RESTAURANT_OWNER)
  @ApiParam({ name: 'id' })
  @ApiOperation({ summary: 'Update restaurant (owner only)' })
  @ApiOkEnvelope(RestaurantResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorForbidden()
  @ApiErrorNotFound()
  @ApiErrorBadRequest()
  update(
    @CurrentUser() user: JwtUserPayload,
    @Param('id') id: string,
    @Body() dto: UpdateRestaurantDto,
  ) {
    return this.restaurantsService.update(id, dto, user.userId);
  }
}

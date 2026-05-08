import { Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../auth/schemas/user-auth.schema';
import { AdminOrdersQueryDto } from './dto/admin-orders-query.dto';
import {
  ApiErrorBadRequest,
  ApiErrorForbidden,
  ApiErrorNotFound,
  ApiErrorUnauthorized,
  ApiOkEnvelope,
  ApiOkEnvelopeArray,
} from '../../common/swagger/api-envelope.decorators';
import {
  AdminStatsDataDto,
  PaginatedAdminOrdersDataDto,
} from '../../common/swagger/dto/responses/admin.response.dto';
import { UserPublicResponseDto } from '../../common/swagger/dto/responses/auth.response.dto';
import { RestaurantResponseDto } from '../../common/swagger/dto/responses/restaurant.response.dto';

@ApiTags('admin')
@ApiBearerAuth()
@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Dashboard stats' })
  @ApiOkEnvelope(AdminStatsDataDto)
  @ApiErrorUnauthorized()
  @ApiErrorForbidden()
  stats() {
    return this.adminService.stats();
  }

  @Get('orders')
  @ApiOperation({ summary: 'All orders with filters' })
  @ApiOkEnvelope(PaginatedAdminOrdersDataDto)
  @ApiErrorUnauthorized()
  @ApiErrorForbidden()
  @ApiErrorBadRequest()
  orders(@Query() q: AdminOrdersQueryDto) {
    return this.adminService.orders(q);
  }

  @Get('restaurants/pending')
  @ApiOperation({ summary: 'Restaurants pending approval' })
  @ApiOkEnvelopeArray(RestaurantResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorForbidden()
  pendingRestaurants() {
    return this.adminService.pendingRestaurants();
  }

  @Patch('restaurants/:id/approve')
  @ApiParam({ name: 'id' })
  @ApiOperation({ summary: 'Approve restaurant' })
  @ApiOkEnvelope(RestaurantResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorForbidden()
  @ApiErrorNotFound()
  @ApiErrorBadRequest()
  approve(@Param('id') id: string) {
    return this.adminService.approveRestaurant(id);
  }

  @Patch('restaurants/:id/suspend')
  @ApiParam({ name: 'id' })
  @ApiOperation({ summary: 'Suspend restaurant' })
  @ApiOkEnvelope(RestaurantResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorForbidden()
  @ApiErrorNotFound()
  @ApiErrorBadRequest()
  suspend(@Param('id') id: string) {
    return this.adminService.suspendRestaurant(id);
  }

  @Get('users')
  @ApiOperation({
    summary: 'All auth users',
    description: 'Optional `q` search on email, fullName, phone. Passwords never returned.',
  })
  @ApiOkEnvelopeArray(UserPublicResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorForbidden()
  users(@Query('q') q?: string) {
    return this.adminService.users(q);
  }
}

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
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateAddressDto } from './dto/create-address.dto';
import { CurrentUser, type JwtUserPayload } from '../../common/decorators/current-user.decorator';
import {
  ApiCreatedEnvelopeArray,
  ApiErrorBadRequest,
  ApiErrorNotFound,
  ApiErrorUnauthorized,
  ApiOkEnvelope,
  ApiOkEnvelopeArray,
} from '../../common/swagger/api-envelope.decorators';
import {
  UserAddressResponseDto,
  UserProfileResponseDto,
} from '../../common/swagger/dto/responses/user.response.dto';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get my profile' })
  @ApiOkEnvelope(UserProfileResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorNotFound()
  getMe(@CurrentUser() user: JwtUserPayload) {
    return this.usersService.getMe(user.userId);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update my profile' })
  @ApiOkEnvelope(UserProfileResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorNotFound()
  updateMe(@CurrentUser() user: JwtUserPayload, @Body() dto: UpdateProfileDto) {
    return this.usersService.updateMe(user.userId, dto);
  }

  @Get('me/addresses')
  @ApiOperation({ summary: 'List my addresses' })
  @ApiOkEnvelopeArray(UserAddressResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorNotFound()
  listAddresses(@CurrentUser() user: JwtUserPayload) {
    return this.usersService.listAddresses(user.userId);
  }

  @Post('me/addresses')
  @ApiOperation({ summary: 'Add address' })
  @ApiCreatedEnvelopeArray(UserAddressResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorNotFound()
  @ApiErrorBadRequest()
  addAddress(
    @CurrentUser() user: JwtUserPayload,
    @Body() dto: CreateAddressDto,
  ) {
    return this.usersService.addAddress(user.userId, dto);
  }

  @Patch('me/addresses/:id/default')
  @ApiParam({ name: 'id', description: 'Address id' })
  @ApiOperation({ summary: 'Set default address' })
  @ApiOkEnvelopeArray(UserAddressResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorNotFound()
  @ApiErrorBadRequest()
  setDefault(
    @CurrentUser() user: JwtUserPayload,
    @Param('id') id: string,
  ) {
    return this.usersService.setDefaultAddress(user.userId, id);
  }

  @Delete('me/addresses/:id')
  @ApiParam({ name: 'id', description: 'Address id' })
  @ApiOperation({ summary: 'Remove address' })
  @ApiOkEnvelopeArray(UserAddressResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorNotFound()
  @ApiErrorBadRequest()
  removeAddress(
    @CurrentUser() user: JwtUserPayload,
    @Param('id') id: string,
  ) {
    return this.usersService.removeAddress(user.userId, id);
  }
}

import { Body, Controller, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { MenuService } from './menu.service';
import { CreateMenuCategoryDto } from './dto/create-menu-category.dto';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';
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
  MenuCategoryResponseDto,
  MenuItemResponseDto,
} from '../../common/swagger/dto/responses/menu.response.dto';

@ApiTags('menu')
@ApiBearerAuth()
@Controller('menu')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  @Post('categories')
  @Roles(UserRole.RESTAURANT_OWNER)
  @ApiOperation({ summary: 'Create menu category (restaurant owner)' })
  @ApiCreatedEnvelope(MenuCategoryResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorForbidden()
  @ApiErrorNotFound()
  @ApiErrorBadRequest()
  createCategory(
    @CurrentUser() user: JwtUserPayload,
    @Body() dto: CreateMenuCategoryDto,
  ) {
    return this.menuService.createCategory(dto, user.userId);
  }

  @Post('items')
  @Roles(UserRole.RESTAURANT_OWNER)
  @ApiOperation({ summary: 'Create menu item (restaurant owner)' })
  @ApiCreatedEnvelope(MenuItemResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorForbidden()
  @ApiErrorNotFound()
  @ApiErrorBadRequest()
  createItem(
    @CurrentUser() user: JwtUserPayload,
    @Body() dto: CreateMenuItemDto,
  ) {
    return this.menuService.createItem(dto, user.userId);
  }

  @Patch('items/:id/availability')
  @Roles(UserRole.RESTAURANT_OWNER)
  @ApiParam({ name: 'id' })
  @ApiOperation({ summary: 'Toggle item availability' })
  @ApiOkEnvelope(MenuItemResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorForbidden()
  @ApiErrorNotFound()
  @ApiErrorBadRequest()
  toggleAvailability(
    @CurrentUser() user: JwtUserPayload,
    @Param('id') id: string,
  ) {
    return this.menuService.toggleAvailability(id, user.userId);
  }

  @Patch('items/:id')
  @Roles(UserRole.RESTAURANT_OWNER)
  @ApiParam({ name: 'id' })
  @ApiOperation({ summary: 'Update menu item' })
  @ApiOkEnvelope(MenuItemResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorForbidden()
  @ApiErrorNotFound()
  @ApiErrorBadRequest()
  updateItem(
    @CurrentUser() user: JwtUserPayload,
    @Param('id') id: string,
    @Body() dto: UpdateMenuItemDto,
  ) {
    return this.menuService.updateItem(id, dto, user.userId);
  }
}

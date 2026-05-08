import { SuccessEnvelopeDto } from './dto/success-envelope.dto';
import { ErrorEnvelopeDto } from './dto/error-envelope.dto';
import {
  AuthTokenPayloadResponseDto,
  UserPublicResponseDto,
} from './dto/responses/auth.response.dto';
import {
  NotificationPrefsResponseDto,
  UserAddressResponseDto,
  UserProfileResponseDto,
} from './dto/responses/user.response.dto';
import {
  RestaurantRatingResponseDto,
  RestaurantResponseDto,
} from './dto/responses/restaurant.response.dto';
import {
  MenuCategoryGroupedResponseDto,
  MenuCategoryResponseDto,
  MenuGroupedApiResponseDto,
  MenuItemLeanResponseDto,
  MenuItemResponseDto,
} from './dto/responses/menu.response.dto';
import {
  CartLineResponseDto,
  CartResponseDto,
  CartSelectedOptionResponseDto,
} from './dto/responses/cart.response.dto';
import {
  DeliveryAddressSnapResponseDto,
  OrderItemSnapResponseDto,
  OrderResponseDto,
  OrderTrackResponseDto,
  PaginatedOrdersDataDto,
  StatusHistoryEntryResponseDto,
} from './dto/responses/order.response.dto';
import {
  PaginatedPaymentsDataDto,
  PaymentResponseDto,
} from './dto/responses/payment.response.dto';
import {
  MarkAllReadDataDto,
  NotificationResponseDto,
  PaginatedNotificationsDataDto,
  UnreadCountDataDto,
} from './dto/responses/notification.response.dto';
import {
  AdminStatsDataDto,
  PaginatedAdminOrdersDataDto,
} from './dto/responses/admin.response.dto';

/** Register all Swagger schema models used in composite responses */
export const SWAGGER_EXTRA_MODELS = [
  SuccessEnvelopeDto,
  ErrorEnvelopeDto,
  UserPublicResponseDto,
  AuthTokenPayloadResponseDto,
  UserAddressResponseDto,
  NotificationPrefsResponseDto,
  UserProfileResponseDto,
  RestaurantRatingResponseDto,
  RestaurantResponseDto,
  MenuItemLeanResponseDto,
  MenuCategoryGroupedResponseDto,
  MenuGroupedApiResponseDto,
  MenuCategoryResponseDto,
  MenuItemResponseDto,
  CartSelectedOptionResponseDto,
  CartLineResponseDto,
  CartResponseDto,
  OrderItemSnapResponseDto,
  DeliveryAddressSnapResponseDto,
  StatusHistoryEntryResponseDto,
  OrderResponseDto,
  OrderTrackResponseDto,
  PaginatedOrdersDataDto,
  PaymentResponseDto,
  PaginatedPaymentsDataDto,
  NotificationResponseDto,
  PaginatedNotificationsDataDto,
  UnreadCountDataDto,
  MarkAllReadDataDto,
  AdminStatsDataDto,
  PaginatedAdminOrdersDataDto,
];

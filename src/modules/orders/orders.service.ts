import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Order,
  OrderDocument,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from './schemas/order.schema';
import { PlaceOrderDto } from './dto/place-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { CancelOrderDto } from './dto/cancel-order.dto';
import { CartService } from '../cart/cart.service';
import { UsersService } from '../users/users.service';
import {
  Restaurant,
  RestaurantDocument,
  RestaurantStatus,
} from '../restaurants/schemas/restaurant.schema';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/schemas/notification.schema';
import { UserRole } from '../auth/schemas/user-auth.schema';
import { CartStatus } from '../cart/schemas/cart.schema';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(Restaurant.name)
    private restaurantModel: Model<RestaurantDocument>,
    private cartService: CartService,
    private usersService: UsersService,
    private notificationsService: NotificationsService,
  ) {}

  private generateOrderNumber(): string {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.random().toString(36).substring(2, 7).toUpperCase();
    return `ORD-${dateStr}-${random}`;
  }

  async place(userId: string, dto: PlaceOrderDto) {
    const cart = await this.cartService.getActiveCart(userId);
    if (!cart || !cart.items?.length || !cart.restaurantId) {
      throw new BadRequestException('Cart is empty');
    }
    const restaurant = await this.restaurantModel.findById(cart.restaurantId);
    if (!restaurant || restaurant.status !== RestaurantStatus.ACTIVE) {
      throw new BadRequestException('Restaurant not available');
    }
    if (cart.subtotal < restaurant.minimumOrder) {
      throw new BadRequestException('Below minimum order amount');
    }
    const address = await this.usersService.getDefaultAddressSnapshot(userId);
    const orderNumber = this.generateOrderNumber();
    const now = new Date();
    const eta = new Date(
      now.getTime() + restaurant.estimatedDeliveryTime * 60 * 1000,
    );
    const order = await this.orderModel.create({
      orderNumber,
      userId: new Types.ObjectId(userId),
      restaurantId: cart.restaurantId,
      items: (cart.items ?? []).map((l) => ({
        menuItemId: l.menuItemId,
        menuItemName: l.menuItemName,
        basePrice: l.basePrice,
        quantity: l.quantity,
        selectedOptions: l.selectedOptions ?? [],
        itemTotal: l.itemTotal,
      })),
      deliveryAddress: address,
      subtotal: cart.subtotal,
      deliveryFee: cart.deliveryFee,
      taxes: cart.taxes,
      total: cart.total,
      paymentMethod: dto.paymentMethod,
      paymentStatus: PaymentStatus.PENDING,
      status: OrderStatus.PENDING,
      statusHistory: [
        { status: OrderStatus.PENDING, timestamp: now, note: 'Order placed' },
      ],
      estimatedDeliveryTime: eta,
    });
    cart.status = CartStatus.CHECKED_OUT;
    await cart.save();
    await this.notificationsService.createForUser(
      userId,
      NotificationType.ORDER_UPDATE,
      'Order placed',
      `Your order ${orderNumber} has been placed`,
      { orderId: String(order._id), orderNumber },
    );
    return order;
  }

  async listMine(userId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.orderModel
        .find({ userId: new Types.ObjectId(userId) })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      this.orderModel.countDocuments({ userId: new Types.ObjectId(userId) }),
    ]);
    return { data, total, page, limit };
  }

  async findOneForUser(id: string, userId: string) {
    if (!Types.ObjectId.isValid(id)) throw new BadRequestException('Invalid id');
    const o = await this.orderModel.findById(id);
    if (!o) throw new NotFoundException('Order not found');
    if (!o.userId.equals(new Types.ObjectId(userId))) {
      throw new ForbiddenException();
    }
    return o;
  }

  async track(id: string, userId: string) {
    const o = await this.findOneForUser(id, userId);
    return {
      status: o.status,
      estimatedDeliveryTime: o.estimatedDeliveryTime,
      orderNumber: o.orderNumber,
    };
  }

  async cancel(id: string, userId: string, dto: CancelOrderDto) {
    const o = await this.findOneForUser(id, userId);
    if (o.status !== OrderStatus.PENDING && o.status !== OrderStatus.CONFIRMED) {
      throw new BadRequestException('Order cannot be cancelled at this stage');
    }
    o.status = OrderStatus.CANCELLED;
    o.cancelReason = dto.reason;
    o.statusHistory = [
      ...(o.statusHistory ?? []),
      {
        status: OrderStatus.CANCELLED,
        timestamp: new Date(),
        note: dto.reason,
      },
    ];
    await o.save();
    await this.notificationsService.createForUser(
      userId,
      NotificationType.ORDER_UPDATE,
      'Order cancelled',
      `Your order was cancelled`,
      { orderId: String(o._id), orderNumber: o.orderNumber },
    );
    return o;
  }

  async updateStatus(
    id: string,
    dto: UpdateOrderStatusDto,
    actorUserId: string,
    actorRole: string,
  ) {
    if (!Types.ObjectId.isValid(id)) throw new BadRequestException('Invalid id');
    const o = await this.orderModel.findById(id);
    if (!o) throw new NotFoundException('Order not found');
    if (actorRole === UserRole.ADMIN) {
      // allowed
    } else if (actorRole === UserRole.RESTAURANT_OWNER) {
      const r = await this.restaurantModel.findById(o.restaurantId);
      if (!r || !r.ownerId.equals(new Types.ObjectId(actorUserId))) {
        throw new ForbiddenException('Not your restaurant order');
      }
    } else {
      throw new ForbiddenException();
    }
    if (dto.status === OrderStatus.CANCELLED) {
      throw new BadRequestException('Use cancel endpoint');
    }
    this.assertTransition(o.status, dto.status);
    o.status = dto.status;
    o.statusHistory = [
      ...(o.statusHistory ?? []),
      {
        status: dto.status,
        timestamp: new Date(),
        note: dto.note,
      },
    ];
    if (dto.status === OrderStatus.DELIVERED) {
      o.actualDeliveryTime = new Date();
    }
    await o.save();
    const uid = String(o.userId);
    if (dto.status === OrderStatus.CONFIRMED) {
      await this.notificationsService.createForUser(
        uid,
        NotificationType.ORDER_UPDATE,
        'Order confirmed',
        'Restaurant confirmed your order',
        { orderId: String(o._id), orderNumber: o.orderNumber },
      );
    } else if (dto.status === OrderStatus.DELIVERED) {
      await this.notificationsService.createForUser(
        uid,
        NotificationType.ORDER_UPDATE,
        'Delivered',
        'Your order has been delivered! Rate your experience',
        { orderId: String(o._id), orderNumber: o.orderNumber },
      );
    }
    return o;
  }

  private assertTransition(from: OrderStatus, to: OrderStatus) {
    if (from === OrderStatus.CANCELLED || from === OrderStatus.DELIVERED) {
      throw new BadRequestException('Terminal state');
    }
    const allowed: Record<OrderStatus, OrderStatus[]> = {
      [OrderStatus.PENDING]: [OrderStatus.CONFIRMED],
      [OrderStatus.CONFIRMED]: [OrderStatus.PREPARING],
      [OrderStatus.PREPARING]: [OrderStatus.READY],
      [OrderStatus.READY]: [OrderStatus.OUT_FOR_DELIVERY],
      [OrderStatus.OUT_FOR_DELIVERY]: [OrderStatus.DELIVERED],
      [OrderStatus.DELIVERED]: [],
      [OrderStatus.CANCELLED]: [],
    };
    if (!allowed[from]?.includes(to)) {
      throw new BadRequestException(`Invalid transition ${from} → ${to}`);
    }
  }

}

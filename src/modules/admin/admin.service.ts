import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UserAuth, UserAuthDocument } from '../auth/schemas/user-auth.schema';
import {
  Restaurant,
  RestaurantDocument,
  RestaurantStatus,
} from '../restaurants/schemas/restaurant.schema';
import { Order, OrderDocument, PaymentStatus } from '../orders/schemas/order.schema';
import { AdminOrdersQueryDto } from './dto/admin-orders-query.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(UserAuth.name) private userModel: Model<UserAuthDocument>,
    @InjectModel(Restaurant.name)
    private restaurantModel: Model<RestaurantDocument>,
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
  ) {}

  async stats() {
    const [totalUsers, totalRestaurants, totalOrders, revenueAgg] =
      await Promise.all([
        this.userModel.countDocuments(),
        this.restaurantModel.countDocuments(),
        this.orderModel.countDocuments(),
        this.orderModel.aggregate<{ _id: null; sum: number }>([
          { $match: { paymentStatus: PaymentStatus.PAID } },
          { $group: { _id: null, sum: { $sum: '$total' } } },
        ]),
      ]);
    const totalRevenue = revenueAgg[0]?.sum ?? 0;
    return { totalUsers, totalRestaurants, totalOrders, totalRevenue };
  }

  async orders(q: AdminOrdersQueryDto) {
    const filter: Record<string, unknown> = {};
    if (q.status) filter.status = q.status;
    if (q.restaurantId && Types.ObjectId.isValid(q.restaurantId)) {
      filter.restaurantId = new Types.ObjectId(q.restaurantId);
    }
    if (q.from || q.to) {
      const range: { $gte?: Date; $lte?: Date } = {};
      if (q.from) range.$gte = new Date(q.from);
      if (q.to) range.$lte = new Date(q.to);
      filter.createdAt = range;
    }
    const page = q.page ?? 1;
    const limit = q.limit ?? 20;
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.orderModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      this.orderModel.countDocuments(filter),
    ]);
    return { data, total, page, limit };
  }

  async pendingRestaurants() {
    return this.restaurantModel
      .find({ status: RestaurantStatus.PENDING })
      .sort({ createdAt: -1 });
  }

  async approveRestaurant(id: string) {
    const r = await this.restaurantModel.findByIdAndUpdate(
      id,
      { $set: { status: RestaurantStatus.ACTIVE } },
      { new: true },
    );
    if (!r) throw new NotFoundException('Restaurant not found');
    return r;
  }

  async suspendRestaurant(id: string) {
    const r = await this.restaurantModel.findByIdAndUpdate(
      id,
      { $set: { status: RestaurantStatus.SUSPENDED } },
      { new: true },
    );
    if (!r) throw new NotFoundException('Restaurant not found');
    return r;
  }

  async users(search?: string) {
    const filter: Record<string, unknown> = {};
    if (search && search.trim()) {
      const rx = new RegExp(escapeRx(search.trim()), 'i');
      filter.$or = [{ email: rx }, { fullName: rx }, { phone: rx }];
    }
    return this.userModel.find(filter).select('-password').sort({ createdAt: -1 }).lean();
  }
}

function escapeRx(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { randomUUID } from 'crypto';
import { Payment, PaymentDocument, PayMethod, PayStatus } from './schemas/payment.schema';
import { Order, OrderDocument, PaymentStatus } from '../orders/schemas/order.schema';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';

const walletBalancesPaisa = new Map<string, number>();

@Injectable()
export class PaymentsService {
  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    private configService: ConfigService,
  ) {}

  private walletForUser(userId: string) {
    if (!walletBalancesPaisa.has(userId)) {
      const start = Number(
        this.configService.get('MOCK_WALLET_BALANCE_PAISA', '5000000'),
      );
      walletBalancesPaisa.set(userId, start);
    }
    return walletBalancesPaisa.get(userId)!;
  }

  async initiate(userId: string, dto: InitiatePaymentDto) {
    if (!Types.ObjectId.isValid(dto.orderId)) {
      throw new BadRequestException('Invalid order');
    }
    const order = await this.orderModel.findById(dto.orderId);
    if (!order) throw new NotFoundException('Order not found');
    if (!order.userId.equals(new Types.ObjectId(userId))) {
      throw new ForbiddenException();
    }
    if (String(order.paymentMethod) !== String(dto.method)) {
      throw new BadRequestException('Method does not match order payment method');
    }
    const existing = await this.paymentModel.findOne({ orderId: order._id });
    if (existing) {
      throw new BadRequestException('Payment already initiated for this order');
    }
    const tx = randomUUID();
    const base = {
      orderId: order._id as Types.ObjectId,
      userId: new Types.ObjectId(userId),
      amount: order.total,
      method: dto.method,
      transactionId: tx,
    };
    if (dto.method === PayMethod.CASH_ON_DELIVERY) {
      const p = await this.paymentModel.create({
        ...base,
        status: PayStatus.PENDING,
      });
      return p;
    }
    if (dto.method === PayMethod.CARD) {
      const p = await this.paymentModel.create({
        ...base,
        status: PayStatus.PROCESSING,
      });
      await new Promise((r) => setTimeout(r, 1000));
      p.status = PayStatus.COMPLETED;
      p.processedAt = new Date();
      await p.save();
      order.paymentStatus = PaymentStatus.PAID;
      await order.save();
      return p;
    }
    if (dto.method === PayMethod.WALLET) {
      const bal = this.walletForUser(userId);
      if (bal < order.total) {
        const p = await this.paymentModel.create({
          ...base,
          status: PayStatus.FAILED,
          processedAt: new Date(),
        });
        return p;
      }
      walletBalancesPaisa.set(userId, bal - order.total);
      const p = await this.paymentModel.create({
        ...base,
        status: PayStatus.COMPLETED,
        processedAt: new Date(),
      });
      order.paymentStatus = PaymentStatus.PAID;
      await order.save();
      return p;
    }
    throw new BadRequestException('Unsupported method');
  }

  async history(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.paymentModel
        .find({ userId: new Types.ObjectId(userId) })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      this.paymentModel.countDocuments({ userId: new Types.ObjectId(userId) }),
    ]);
    return { data, total, page, limit };
  }

  async findOne(userId: string, id: string) {
    if (!Types.ObjectId.isValid(id)) throw new BadRequestException('Invalid id');
    const p = await this.paymentModel.findById(id);
    if (!p) throw new NotFoundException('Payment not found');
    if (!p.userId.equals(new Types.ObjectId(userId))) {
      throw new ForbiddenException();
    }
    return p;
  }
}

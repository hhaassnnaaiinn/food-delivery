import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type OrderDocument = HydratedDocument<Order>;

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PREPARING = 'preparing',
  READY = 'ready',
  OUT_FOR_DELIVERY = 'out_for_delivery',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
}

export enum PaymentMethod {
  CASH_ON_DELIVERY = 'cash_on_delivery',
  CARD = 'card',
  WALLET = 'wallet',
}

export enum PaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

@Schema({ _id: false })
export class SelectedOptionSnap {
  @Prop({ required: true })
  groupName: string;

  @Prop({ required: true })
  choice: string;

  @Prop({ type: Number, default: 0 })
  additionalPrice: number;
}

const SelectedOptionSnapSchema = SchemaFactory.createForClass(SelectedOptionSnap);

@Schema({ _id: false })
export class OrderItemSnap {
  @Prop({ type: Types.ObjectId, required: true })
  menuItemId: Types.ObjectId;

  @Prop({ required: true })
  menuItemName: string;

  @Prop({ type: Number, required: true })
  basePrice: number;

  @Prop({ type: Number, required: true })
  quantity: number;

  @Prop({ type: [SelectedOptionSnapSchema], default: [] })
  selectedOptions: SelectedOptionSnap[];

  @Prop({ type: Number, required: true })
  itemTotal: number;
}

const OrderItemSnapSchema = SchemaFactory.createForClass(OrderItemSnap);

@Schema({ _id: false })
export class DeliveryAddressSnap {
  @Prop({ required: true })
  street: string;

  @Prop({ required: true })
  city: string;

  @Prop({ type: Number, required: true })
  lat: number;

  @Prop({ type: Number, required: true })
  lng: number;
}

const DeliveryAddressSnapSchema = SchemaFactory.createForClass(DeliveryAddressSnap);

@Schema({ _id: false })
export class StatusHistoryEntry {
  @Prop({ type: String, required: true })
  status: string;

  @Prop({ type: Date, default: () => new Date() })
  timestamp: Date;

  @Prop()
  note?: string;
}

const StatusHistoryEntrySchema = SchemaFactory.createForClass(StatusHistoryEntry);

@Schema({ timestamps: true, collection: 'orders' })
export class Order {
  @Prop({ required: true, unique: true })
  orderNumber: string;

  @Prop({ type: Types.ObjectId, required: true, ref: 'UserAuth' })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, ref: 'Restaurant' })
  restaurantId: Types.ObjectId;

  @Prop({ type: [OrderItemSnapSchema], default: [] })
  items: OrderItemSnap[];

  @Prop({ type: DeliveryAddressSnapSchema, required: true })
  deliveryAddress: DeliveryAddressSnap;

  @Prop({ type: Number, required: true })
  subtotal: number;

  @Prop({ type: Number, required: true })
  deliveryFee: number;

  @Prop({ type: Number, required: true })
  taxes: number;

  @Prop({ type: Number, required: true })
  total: number;

  @Prop({ type: String, enum: PaymentMethod, required: true })
  paymentMethod: PaymentMethod;

  @Prop({
    type: String,
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  paymentStatus: PaymentStatus;

  @Prop({ type: String, enum: OrderStatus, default: OrderStatus.PENDING })
  status: OrderStatus;

  @Prop({ type: [StatusHistoryEntrySchema], default: [] })
  statusHistory: StatusHistoryEntry[];

  @Prop({ type: Date })
  estimatedDeliveryTime?: Date;

  @Prop({ type: Date })
  actualDeliveryTime?: Date;

  @Prop()
  cancelReason?: string;
}

export const OrderSchema = SchemaFactory.createForClass(Order);

OrderSchema.index({ userId: 1, createdAt: -1 });
OrderSchema.index({ restaurantId: 1 });

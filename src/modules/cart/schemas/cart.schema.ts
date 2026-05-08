import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CartDocument = HydratedDocument<Cart>;

export enum CartStatus {
  ACTIVE = 'active',
  CHECKED_OUT = 'checked_out',
  EXPIRED = 'expired',
}

@Schema({ _id: false })
export class SelectedOptionLine {
  @Prop({ required: true })
  groupName: string;

  @Prop({ required: true })
  choice: string;

  @Prop({ type: Number, default: 0 })
  additionalPrice: number;
}

const SelectedOptionLineSchema = SchemaFactory.createForClass(SelectedOptionLine);

@Schema()
export class CartLine {
  @Prop({ type: Types.ObjectId })
  _id?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, ref: 'MenuItem' })
  menuItemId: Types.ObjectId;

  @Prop({ required: true })
  menuItemName: string;

  @Prop({ type: Number, required: true })
  basePrice: number;

  @Prop({ type: Number, required: true, min: 1 })
  quantity: number;

  @Prop({ type: [SelectedOptionLineSchema], default: [] })
  selectedOptions: SelectedOptionLine[];

  @Prop({ type: Number, required: true })
  itemTotal: number;
}

const CartLineSchema = SchemaFactory.createForClass(CartLine);

@Schema({ timestamps: true, collection: 'carts' })
export class Cart {
  @Prop({ type: Types.ObjectId, required: true, ref: 'UserAuth' })
  userId: Types.ObjectId;

  /** Set when the first line item is added */
  @Prop({ type: Types.ObjectId, ref: 'Restaurant' })
  restaurantId?: Types.ObjectId;

  @Prop({ type: [CartLineSchema], default: [] })
  items: CartLine[];

  @Prop({ type: Number, default: 0 })
  subtotal: number;

  @Prop({ type: Number, default: 0 })
  deliveryFee: number;

  @Prop({ type: Number, default: 0 })
  taxes: number;

  @Prop({ type: Number, default: 0 })
  total: number;

  @Prop({ type: Date, required: true })
  expiresAt: Date;

  @Prop({ type: String, enum: CartStatus, default: CartStatus.ACTIVE })
  status: CartStatus;
}

export const CartSchema = SchemaFactory.createForClass(Cart);

CartSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
CartSchema.index({ userId: 1, status: 1 });

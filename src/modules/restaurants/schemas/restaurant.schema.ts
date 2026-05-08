import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type RestaurantDocument = HydratedDocument<Restaurant>;

export enum RestaurantStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
}

@Schema({ _id: false })
export class RatingAgg {
  @Prop({ default: 0 })
  avg: number;

  @Prop({ default: 0 })
  count: number;
}

const RatingAggSchema = SchemaFactory.createForClass(RatingAgg);

@Schema({ timestamps: true, collection: 'restaurants' })
export class Restaurant {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true })
  description?: string;

  @Prop({ type: [String], default: [] })
  cuisineTypes: string[];

  @Prop({ required: true, trim: true })
  city: string;

  @Prop({ required: true, trim: true })
  address: string;

  @Prop({
    type: {
      type: String,
      enum: ['Point'],
      required: true,
    },
    coordinates: { type: [Number], required: true },
  })
  location: { type: 'Point'; coordinates: [number, number] };

  @Prop()
  coverImage?: string;

  @Prop()
  logoImage?: string;

  @Prop({ type: RatingAggSchema, default: () => ({ avg: 0, count: 0 }) })
  rating: RatingAgg;

  @Prop({ default: true })
  isOpen: boolean;

  @Prop({ type: Object, default: {} })
  openingHours: Record<string, { open: string; close: string }>;

  /** Minimum order total in paisa */
  @Prop({ type: Number, default: 0 })
  minimumOrder: number;

  /** Delivery fee in paisa */
  @Prop({ type: Number, default: 0 })
  deliveryFee: number;

  /** Estimated delivery time in minutes */
  @Prop({ type: Number, default: 45 })
  estimatedDeliveryTime: number;

  @Prop({ type: Types.ObjectId, required: true, ref: 'UserAuth' })
  ownerId: Types.ObjectId;

  @Prop({
    type: String,
    enum: RestaurantStatus,
    default: RestaurantStatus.PENDING,
  })
  status: RestaurantStatus;
}

export const RestaurantSchema = SchemaFactory.createForClass(Restaurant);

RestaurantSchema.index({ location: '2dsphere' });
RestaurantSchema.index({ name: 'text', description: 'text' });

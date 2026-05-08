import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type UserProfileDocument = HydratedDocument<UserProfile>;

@Schema({ _id: true })
export class UserAddress {
  @Prop({ type: Types.ObjectId })
  _id?: Types.ObjectId;

  @Prop({ required: true, trim: true })
  label: string;

  @Prop({ required: true, trim: true })
  street: string;

  @Prop({ required: true, trim: true })
  city: string;

  @Prop({ type: Number, required: true })
  lat: number;

  @Prop({ type: Number, required: true })
  lng: number;

  @Prop({ default: false })
  isDefault: boolean;
}

const UserAddressSchema = SchemaFactory.createForClass(UserAddress);

@Schema({ _id: false })
export class NotificationPrefs {
  @Prop({ default: true })
  push: boolean;

  @Prop({ default: true })
  email: boolean;

  @Prop({ default: false })
  sms: boolean;
}

const NotificationPrefsSchema = SchemaFactory.createForClass(NotificationPrefs);

@Schema({ timestamps: true, collection: 'user_profiles' })
export class UserProfile {
  @Prop({ type: Types.ObjectId, required: true, unique: true, ref: 'UserAuth' })
  userId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  fullName: string;

  @Prop({ required: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true, trim: true })
  phone: string;

  @Prop({ trim: true })
  avatarUrl?: string;

  @Prop({ type: [UserAddressSchema], default: [] })
  addresses: UserAddress[];

  @Prop({ type: Types.ObjectId })
  defaultAddressId?: Types.ObjectId;

  @Prop({
    type: NotificationPrefsSchema,
    default: () => ({ push: true, email: true, sms: false }),
  })
  notificationPrefs: NotificationPrefs;
}

export const UserProfileSchema = SchemaFactory.createForClass(UserProfile);

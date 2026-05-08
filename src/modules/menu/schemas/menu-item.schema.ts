import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type MenuItemDocument = HydratedDocument<MenuItem>;

@Schema({ _id: false })
export class OptionChoice {
  @Prop({ required: true, trim: true })
  name: string;

  /** Additional price in paisa */
  @Prop({ type: Number, default: 0 })
  price: number;
}

const OptionChoiceSchema = SchemaFactory.createForClass(OptionChoice);

@Schema({ _id: false })
export class ItemOptionGroup {
  @Prop({ required: true, trim: true })
  groupName: string;

  @Prop({ default: false })
  isRequired: boolean;

  @Prop({ type: [OptionChoiceSchema], default: [] })
  choices: OptionChoice[];
}

const ItemOptionGroupSchema = SchemaFactory.createForClass(ItemOptionGroup);

@Schema({ timestamps: true, collection: 'menuitems' })
export class MenuItem {
  @Prop({ type: Types.ObjectId, required: true, ref: 'MenuCategory' })
  categoryId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, ref: 'Restaurant' })
  restaurantId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true })
  description?: string;

  /** Base price in paisa */
  @Prop({ type: Number, required: true })
  price: number;

  @Prop()
  imageUrl?: string;

  @Prop({ default: true })
  isAvailable: boolean;

  @Prop({ type: Number })
  calories?: number;

  @Prop({ type: [String], default: [] })
  dietaryTags: string[];

  @Prop({ type: [ItemOptionGroupSchema], default: [] })
  options: ItemOptionGroup[];
}

export const MenuItemSchema = SchemaFactory.createForClass(MenuItem);

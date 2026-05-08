import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Cart, CartDocument, CartStatus } from './schemas/cart.schema';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { MenuItem, MenuItemDocument } from '../menu/schemas/menu-item.schema';
import {
  Restaurant,
  RestaurantDocument,
  RestaurantStatus,
} from '../restaurants/schemas/restaurant.schema';

@Injectable()
export class CartService {
  constructor(
    @InjectModel(Cart.name) private cartModel: Model<CartDocument>,
    @InjectModel(MenuItem.name) private menuItemModel: Model<MenuItemDocument>,
    @InjectModel(Restaurant.name)
    private restaurantModel: Model<RestaurantDocument>,
    private configService: ConfigService,
  ) {}

  private ttlMs() {
    return 24 * 60 * 60 * 1000;
  }

  private taxBps() {
    return Number(this.configService.get('TAX_BPS', '0'));
  }

  async getActiveCart(userId: string) {
    const now = new Date();
    return this.cartModel.findOne({
      userId: new Types.ObjectId(userId),
      status: CartStatus.ACTIVE,
      expiresAt: { $gt: now },
    });
  }

  async createOrGet(userId: string) {
    const existing = await this.getActiveCart(userId);
    if (existing) return existing;
    return this.cartModel.create({
      userId: new Types.ObjectId(userId),
      items: [],
      subtotal: 0,
      deliveryFee: 0,
      taxes: 0,
      total: 0,
      expiresAt: new Date(Date.now() + this.ttlMs()),
      status: CartStatus.ACTIVE,
    });
  }

  async addItem(userId: string, dto: AddCartItemDto) {
    if (!Types.ObjectId.isValid(dto.menuItemId)) {
      throw new BadRequestException('Invalid menu item');
    }
    const item = await this.menuItemModel.findById(dto.menuItemId);
    if (!item || !item.isAvailable) {
      throw new NotFoundException('Menu item not available');
    }
    const restaurant = await this.restaurantModel.findById(item.restaurantId);
    if (!restaurant || restaurant.status !== RestaurantStatus.ACTIVE) {
      throw new BadRequestException('Restaurant not available');
    }
    const cart =
      (await this.getActiveCart(userId)) ??
      (await this.createOrGet(userId));
    if (cart.restaurantId && !cart.restaurantId.equals(item.restaurantId)) {
      throw new BadRequestException(
        'Cart can only contain items from one restaurant',
      );
    }
    const selected = this.resolveOptionsPrice(item, dto.selectedOptions ?? []);
    const unitExtra = selected.reduce((s, o) => s + o.additionalPrice, 0);
    const unitTotal = item.price + unitExtra;
    const lineTotal = unitTotal * dto.quantity;

    const lineId = new Types.ObjectId();
    const line = {
      _id: lineId,
      menuItemId: item._id,
      menuItemName: item.name,
      basePrice: item.price,
      quantity: dto.quantity,
      selectedOptions: selected,
      itemTotal: lineTotal,
    };

    const existingIdx = (cart.items ?? []).findIndex((l) =>
      l.menuItemId.equals(item._id) &&
      JSON.stringify(l.selectedOptions) === JSON.stringify(selected),
    );
    if (existingIdx >= 0) {
      const L = cart.items[existingIdx];
      L.quantity += dto.quantity;
      L.itemTotal = (item.price + unitExtra) * L.quantity;
    } else {
      if (!cart.restaurantId) cart.restaurantId = item.restaurantId;
      cart.items = [...(cart.items ?? []), line as (typeof cart.items)[0]];
    }
    cart.expiresAt = new Date(Date.now() + this.ttlMs());
    await this.recalcTotals(cart, restaurant);
    await cart.save();
    return cart;
  }

  async updateItemQuantity(
    userId: string,
    lineItemId: string,
    dto: UpdateCartItemDto,
  ) {
    const cart = await this.requireActiveCart(userId);
    if (!Types.ObjectId.isValid(lineItemId)) {
      throw new BadRequestException('Invalid line id');
    }
    const lid = new Types.ObjectId(lineItemId);
    const line = (cart.items ?? []).find((l) => l._id?.equals(lid));
    if (!line) throw new NotFoundException('Line not found');
    const item = await this.menuItemModel.findById(line.menuItemId);
    if (!item) throw new NotFoundException('Menu item missing');
    const unitExtra = (line.selectedOptions ?? []).reduce(
      (s, o) => s + o.additionalPrice,
      0,
    );
    line.quantity = dto.quantity;
    line.itemTotal = (item.price + unitExtra) * dto.quantity;
    const restaurant = await this.restaurantModel.findById(cart.restaurantId);
    if (!restaurant) throw new BadRequestException('Restaurant missing');
    cart.expiresAt = new Date(Date.now() + this.ttlMs());
    await this.recalcTotals(cart, restaurant);
    await cart.save();
    return cart;
  }

  async removeItem(userId: string, lineItemId: string) {
    const cart = await this.requireActiveCart(userId);
    if (!Types.ObjectId.isValid(lineItemId)) {
      throw new BadRequestException('Invalid line id');
    }
    const lid = new Types.ObjectId(lineItemId);
    cart.items = (cart.items ?? []).filter((l) => !l._id?.equals(lid));
    if (cart.items.length === 0) cart.restaurantId = undefined;
    const restaurant = cart.restaurantId
      ? await this.restaurantModel.findById(cart.restaurantId)
      : null;
    cart.expiresAt = new Date(Date.now() + this.ttlMs());
    await this.recalcTotals(cart, restaurant ?? undefined);
    await cart.save();
    return cart;
  }

  async clear(userId: string) {
    const cart = await this.requireActiveCart(userId);
    cart.items = [];
    cart.restaurantId = undefined;
    await this.recalcTotals(cart, undefined);
    await cart.save();
    return cart;
  }

  private async requireActiveCart(userId: string) {
    const cart = await this.getActiveCart(userId);
    if (!cart) throw new NotFoundException('No active cart');
    return cart;
  }

  private resolveOptionsPrice(
    item: MenuItemDocument,
    selected: { groupName: string; choice: string }[],
  ) {
    const out: { groupName: string; choice: string; additionalPrice: number }[] =
      [];
    for (const sel of selected) {
      const group = (item.options ?? []).find(
        (g) => g.groupName === sel.groupName,
      );
      if (!group) {
        throw new BadRequestException(`Unknown option group ${sel.groupName}`);
      }
      const choice = (group.choices ?? []).find((c) => c.name === sel.choice);
      if (!choice) {
        throw new BadRequestException(`Unknown choice in ${sel.groupName}`);
      }
      out.push({
        groupName: sel.groupName,
        choice: sel.choice,
        additionalPrice: choice.price,
      });
    }
    for (const g of item.options ?? []) {
      if (!g.isRequired) continue;
      if (!selected.some((s) => s.groupName === g.groupName)) {
        throw new BadRequestException(`Missing required option ${g.groupName}`);
      }
    }
    return out;
  }

  private async recalcTotals(
    cart: CartDocument,
    restaurant?: RestaurantDocument | null,
  ) {
    const subtotal = (cart.items ?? []).reduce((s, l) => s + l.itemTotal, 0);
    cart.subtotal = subtotal;
    const deliveryFee = restaurant?.deliveryFee ?? 0;
    cart.deliveryFee = subtotal > 0 ? deliveryFee : 0;
    const tax = Math.round((subtotal * this.taxBps()) / 10000);
    cart.taxes = subtotal > 0 ? tax : 0;
    cart.total = subtotal + cart.deliveryFee + cart.taxes;
  }
}

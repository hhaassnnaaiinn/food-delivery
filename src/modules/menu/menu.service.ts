import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { MenuCategory, MenuCategoryDocument } from './schemas/menu-category.schema';
import { MenuItem, MenuItemDocument } from './schemas/menu-item.schema';
import { Restaurant, RestaurantDocument } from '../restaurants/schemas/restaurant.schema';
import { CreateMenuCategoryDto } from './dto/create-menu-category.dto';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';

@Injectable()
export class MenuService {
  constructor(
    @InjectModel(MenuCategory.name)
    private categoryModel: Model<MenuCategoryDocument>,
    @InjectModel(MenuItem.name) private itemModel: Model<MenuItemDocument>,
    @InjectModel(Restaurant.name)
    private restaurantModel: Model<RestaurantDocument>,
  ) {}

  async assertRestaurantOwner(restaurantId: string, ownerUserId: string) {
    const r = await this.restaurantModel.findById(restaurantId);
    if (!r) throw new NotFoundException('Restaurant not found');
    if (!r.ownerId.equals(new Types.ObjectId(ownerUserId))) {
      throw new ForbiddenException('Not the restaurant owner');
    }
    return r;
  }

  async getMenuGrouped(restaurantId: string) {
    if (!Types.ObjectId.isValid(restaurantId)) {
      throw new BadRequestException('Invalid restaurant id');
    }
    const r = await this.restaurantModel.findById(restaurantId);
    if (!r) throw new NotFoundException('Restaurant not found');
    const categories = await this.categoryModel
      .find({ restaurantId: r._id, isActive: true })
      .sort({ displayOrder: 1, name: 1 })
      .lean();
    const items = await this.itemModel
      .find({ restaurantId: r._id })
      .sort({ name: 1 })
      .lean();
    const byCat = new Map<string, typeof items>();
    for (const it of items) {
      const k = String(it.categoryId);
      const arr = byCat.get(k) ?? [];
      arr.push(it);
      byCat.set(k, arr);
    }
    return {
      restaurant: { id: String(r._id), name: r.name, city: r.city },
      categories: categories.map((c) => ({
        ...c,
        id: String(c._id),
        items: byCat.get(String(c._id)) ?? [],
      })),
    };
  }

  async createCategory(dto: CreateMenuCategoryDto, ownerUserId: string) {
    await this.assertRestaurantOwner(dto.restaurantId, ownerUserId);
    return this.categoryModel.create({
      restaurantId: new Types.ObjectId(dto.restaurantId),
      name: dto.name,
      description: dto.description,
      displayOrder: dto.displayOrder ?? 0,
      isActive: dto.isActive ?? true,
    });
  }

  async createItem(dto: CreateMenuItemDto, ownerUserId: string) {
    await this.assertRestaurantOwner(dto.restaurantId, ownerUserId);
    const cat = await this.categoryModel.findById(dto.categoryId);
    if (!cat || !cat.restaurantId.equals(new Types.ObjectId(dto.restaurantId))) {
      throw new BadRequestException('Category does not belong to restaurant');
    }
    return this.itemModel.create({
      categoryId: new Types.ObjectId(dto.categoryId),
      restaurantId: new Types.ObjectId(dto.restaurantId),
      name: dto.name,
      description: dto.description,
      price: dto.price,
      imageUrl: dto.imageUrl,
      isAvailable: dto.isAvailable ?? true,
      calories: dto.calories,
      dietaryTags: dto.dietaryTags ?? [],
      options: dto.options ?? [],
    });
  }

  async updateItem(id: string, dto: UpdateMenuItemDto, ownerUserId: string) {
    const item = await this.itemModel.findById(id);
    if (!item) throw new NotFoundException('Menu item not found');
    await this.assertRestaurantOwner(String(item.restaurantId), ownerUserId);
    Object.assign(item, dto);
    await item.save();
    return item;
  }

  async toggleAvailability(id: string, ownerUserId: string) {
    const item = await this.itemModel.findById(id);
    if (!item) throw new NotFoundException('Menu item not found');
    await this.assertRestaurantOwner(String(item.restaurantId), ownerUserId);
    item.isAvailable = !item.isAvailable;
    await item.save();
    return item;
  }

  async findItemById(id: string) {
    return this.itemModel.findById(id);
  }
}

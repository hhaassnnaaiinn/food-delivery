import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Restaurant,
  RestaurantDocument,
  RestaurantStatus,
} from './schemas/restaurant.schema';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';
import { ListRestaurantsDto } from './dto/list-restaurants.dto';
import { SearchRestaurantsDto } from './dto/search-restaurants.dto';
import { MenuService } from '../menu/menu.service';

@Injectable()
export class RestaurantsService {
  constructor(
    @InjectModel(Restaurant.name)
    private restaurantModel: Model<RestaurantDocument>,
    private menuService: MenuService,
  ) {}

  async listActive(query: ListRestaurantsDto) {
    const filter: Record<string, unknown> = { status: RestaurantStatus.ACTIVE };
    if (query.city) filter.city = new RegExp(`^${escapeRegex(query.city)}$`, 'i');
    if (query.cuisineType) {
      filter.cuisineTypes = new RegExp(escapeRegex(query.cuisineType), 'i');
    }
    if (query.isOpen !== undefined) filter.isOpen = query.isOpen;
    return this.restaurantModel.find(filter).sort({ name: 1 }).lean();
  }

  async search(dto: SearchRestaurantsDto) {
    const filter: Record<string, unknown> = { status: RestaurantStatus.ACTIVE };
    if (dto.city) filter.city = new RegExp(`^${escapeRegex(dto.city)}$`, 'i');
    if (dto.q && dto.q.trim()) {
      filter.$text = { $search: dto.q };
    }
    const q = this.restaurantModel.find(filter);
    if (dto.q && dto.q.trim()) {
      q.select({ score: { $meta: 'textScore' } }).sort({ score: { $meta: 'textScore' } });
    } else {
      q.sort({ name: 1 });
    }
    return q.lean();
  }

  async findOne(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new BadRequestException('Invalid id');
    const r = await this.restaurantModel.findOne({
      _id: id,
      status: RestaurantStatus.ACTIVE,
    });
    if (!r) throw new NotFoundException('Restaurant not found');
    return r;
  }

  async getMenu(restaurantId: string) {
    return this.menuService.getMenuGrouped(restaurantId);
  }

  async create(dto: CreateRestaurantDto, ownerUserId: string) {
    const [lng, lat] = dto.coordinates;
    return this.restaurantModel.create({
      name: dto.name,
      description: dto.description,
      cuisineTypes: dto.cuisineTypes,
      city: dto.city,
      address: dto.address,
      location: { type: 'Point', coordinates: [lng, lat] },
      coverImage: dto.coverImage,
      logoImage: dto.logoImage,
      rating: { avg: 0, count: 0 },
      isOpen: dto.isOpen ?? true,
      openingHours: dto.openingHours ?? {},
      minimumOrder: dto.minimumOrder ?? 0,
      deliveryFee: dto.deliveryFee ?? 0,
      estimatedDeliveryTime: dto.estimatedDeliveryTime ?? 45,
      ownerId: new Types.ObjectId(ownerUserId),
      status: RestaurantStatus.PENDING,
    });
  }

  async update(id: string, dto: UpdateRestaurantDto, ownerUserId: string) {
    const r = await this.restaurantModel.findById(id);
    if (!r) throw new NotFoundException('Restaurant not found');
    if (!r.ownerId.equals(new Types.ObjectId(ownerUserId))) {
      throw new ForbiddenException('Not the restaurant owner');
    }
    if (dto.name !== undefined) r.name = dto.name;
    if (dto.description !== undefined) r.description = dto.description;
    if (dto.cuisineTypes !== undefined) r.cuisineTypes = dto.cuisineTypes;
    if (dto.city !== undefined) r.city = dto.city;
    if (dto.address !== undefined) r.address = dto.address;
    if (dto.coordinates) {
      const [lng, lat] = dto.coordinates;
      r.location = { type: 'Point', coordinates: [lng, lat] };
    }
    if (dto.coverImage !== undefined) r.coverImage = dto.coverImage;
    if (dto.logoImage !== undefined) r.logoImage = dto.logoImage;
    if (dto.isOpen !== undefined) r.isOpen = dto.isOpen;
    if (dto.openingHours !== undefined) r.openingHours = dto.openingHours;
    if (dto.minimumOrder !== undefined) r.minimumOrder = dto.minimumOrder;
    if (dto.deliveryFee !== undefined) r.deliveryFee = dto.deliveryFee;
    if (dto.estimatedDeliveryTime !== undefined) {
      r.estimatedDeliveryTime = dto.estimatedDeliveryTime;
    }
    await r.save();
    return r;
  }

  async findByIdAnyStatus(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new BadRequestException('Invalid id');
    const r = await this.restaurantModel.findById(id);
    if (!r) throw new NotFoundException('Restaurant not found');
    return r;
  }

  async setStatus(id: string, status: RestaurantStatus) {
    const r = await this.restaurantModel.findByIdAndUpdate(
      id,
      { $set: { status } },
      { new: true },
    );
    if (!r) throw new NotFoundException('Restaurant not found');
    return r;
  }
}

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

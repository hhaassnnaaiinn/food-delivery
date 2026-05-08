import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UserProfile, UserProfileDocument } from './schemas/user.schema';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateAddressDto } from './dto/create-address.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(UserProfile.name)
    private profileModel: Model<UserProfileDocument>,
  ) {}

  async ensureProfileFromAuth(
    userId: string,
    fullName: string,
    email: string,
    phone: string,
  ) {
    const existing = await this.profileModel.findOne({ userId: new Types.ObjectId(userId) });
    if (existing) return existing;
    return this.profileModel.create({
      userId: new Types.ObjectId(userId),
      fullName,
      email,
      phone,
      addresses: [],
      notificationPrefs: { push: true, email: true, sms: false },
    });
  }

  async getMe(userId: string) {
    const profile = await this.profileModel.findOne({
      userId: new Types.ObjectId(userId),
    });
    if (!profile) {
      throw new NotFoundException('Profile not found');
    }
    return profile;
  }

  async updateMe(userId: string, dto: UpdateProfileDto) {
    const profile = await this.profileModel.findOneAndUpdate(
      { userId: new Types.ObjectId(userId) },
      { $set: dto },
      { new: true },
    );
    if (!profile) throw new NotFoundException('Profile not found');
    return profile;
  }

  async listAddresses(userId: string) {
    const p = await this.getMe(userId);
    return p.addresses ?? [];
  }

  async addAddress(userId: string, dto: CreateAddressDto) {
    const profile = await this.getMe(userId);
    const id = new Types.ObjectId();
    const addr = {
      _id: id,
      label: dto.label,
      street: dto.street,
      city: dto.city,
      lat: dto.lat,
      lng: dto.lng,
      isDefault: dto.isDefault ?? false,
    };
    if (addr.isDefault) {
      for (const a of profile.addresses ?? []) {
        a.isDefault = false;
      }
      profile.defaultAddressId = id;
    }
    profile.addresses = [...(profile.addresses ?? []), addr];
    await profile.save();
    return profile.addresses;
  }

  async setDefaultAddress(userId: string, addressId: string) {
    if (!Types.ObjectId.isValid(addressId)) {
      throw new BadRequestException('Invalid address id');
    }
    const profile = await this.getMe(userId);
    const oid = new Types.ObjectId(addressId);
    const found = (profile.addresses ?? []).some((a) => a._id?.equals(oid));
    if (!found) throw new NotFoundException('Address not found');
    for (const a of profile.addresses ?? []) {
      a.isDefault = !!a._id?.equals(oid);
    }
    profile.defaultAddressId = oid;
    await profile.save();
    return profile.addresses;
  }

  async removeAddress(userId: string, addressId: string) {
    if (!Types.ObjectId.isValid(addressId)) {
      throw new BadRequestException('Invalid address id');
    }
    const profile = await this.getMe(userId);
    const oid = new Types.ObjectId(addressId);
    profile.addresses = (profile.addresses ?? []).filter(
      (a) => !a._id?.equals(oid),
    );
    if (profile.defaultAddressId?.equals(oid)) {
      profile.defaultAddressId = undefined;
    }
    await profile.save();
    return profile.addresses;
  }

  /** Default delivery address snapshot for orders */
  async getDefaultAddressSnapshot(userId: string) {
    const profile = await this.getMe(userId);
    const list = profile.addresses ?? [];
    let chosen = list.find((a) => a.isDefault);
    if (!chosen && profile.defaultAddressId) {
      chosen = list.find((a) => a._id?.equals(profile.defaultAddressId!));
    }
    if (!chosen && list.length) chosen = list[0];
    if (!chosen) {
      throw new BadRequestException('Add a delivery address before ordering');
    }
    return {
      street: chosen.street,
      city: chosen.city,
      lat: chosen.lat,
      lng: chosen.lng,
    };
  }
}

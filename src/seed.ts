import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { AppModule } from './app.module';
import { UserAuth, UserAuthDocument, UserRole } from './modules/auth/schemas/user-auth.schema';
import {
  Restaurant,
  RestaurantDocument,
  RestaurantStatus,
} from './modules/restaurants/schemas/restaurant.schema';
import { MenuCategory, MenuCategoryDocument } from './modules/menu/schemas/menu-category.schema';
import { MenuItem, MenuItemDocument } from './modules/menu/schemas/menu-item.schema';
import { UserProfile, UserProfileDocument } from './modules/users/schemas/user.schema';

async function run() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });
  const userModel = app.get<Model<UserAuthDocument>>(getModelToken(UserAuth.name));
  const restaurantModel = app.get<Model<RestaurantDocument>>(
    getModelToken(Restaurant.name),
  );
  const categoryModel = app.get<Model<MenuCategoryDocument>>(
    getModelToken(MenuCategory.name),
  );
  const itemModel = app.get<Model<MenuItemDocument>>(getModelToken(MenuItem.name));
  const profileModel = app.get<Model<UserProfileDocument>>(
    getModelToken(UserProfile.name),
  );

  const hash = (p: string) => bcrypt.hash(p, 10);

  const adminEmail = 'admin@food.com';
  let admin = await userModel.findOne({ email: adminEmail });
  if (!admin) {
    admin = await userModel.create({
      fullName: 'Admin',
      email: adminEmail,
      phone: '+923000000001',
      password: await hash('Admin123!'),
      role: UserRole.ADMIN,
      isActive: true,
    });
    await profileModel.create({
      userId: admin._id,
      fullName: 'Admin',
      email: adminEmail,
      phone: '+923000000001',
      addresses: [],
      notificationPrefs: { push: true, email: true, sms: false },
    });
    console.log('Created admin:', adminEmail);
  } else {
    console.log('Admin already exists');
  }

  const custEmail = 'customer@food.com';
  let customer = await userModel.findOne({ email: custEmail });
  if (!customer) {
    customer = await userModel.create({
      fullName: 'Sample Customer',
      email: custEmail,
      phone: '+923000000002',
      password: await hash('Customer123!'),
      role: UserRole.CUSTOMER,
      isActive: true,
    });
    await profileModel.create({
      userId: customer._id,
      fullName: 'Sample Customer',
      email: custEmail,
      phone: '+923000000002',
      addresses: [
        {
          label: 'Home',
          street: 'Clifton Block 2',
          city: 'Karachi',
          lat: 24.8138,
          lng: 67.0299,
          isDefault: true,
        },
      ],
      defaultAddressId: undefined,
      notificationPrefs: { push: true, email: true, sms: false },
    });
    const p = await profileModel.findOne({ userId: customer._id });
    if (p?.addresses?.[0]?._id) {
      p.defaultAddressId = p.addresses[0]._id as typeof p.defaultAddressId;
      await p.save();
    }
    console.log('Created customer:', custEmail);
  } else {
    console.log('Customer already exists');
  }

  let owner = await userModel.findOne({ email: 'owner@food.com' });
  if (!owner) {
    owner = await userModel.create({
      fullName: 'Seed Owner',
      email: 'owner@food.com',
      phone: '+923000000003',
      password: await hash('Owner123!'),
      role: UserRole.RESTAURANT_OWNER,
      isActive: true,
    });
    await profileModel.create({
      userId: owner._id,
      fullName: 'Seed Owner',
      email: 'owner@food.com',
      phone: '+923000000003',
      addresses: [],
      notificationPrefs: { push: true, email: true, sms: false },
    });
    console.log('Created owner: owner@food.com');
  }

  const existingRestaurant = await restaurantModel.findOne({
    name: 'Karachi Bites',
  });
  if (existingRestaurant) {
    console.log('Sample restaurants already present, skipping menu seed');
    await app.close();
    return;
  }

  if (!owner) {
    owner = await userModel.findOne({ role: UserRole.RESTAURANT_OWNER });
  }
  if (!owner) {
    console.error('No restaurant owner for seed');
    await app.close();
    return;
  }

  const hours = {
    mon: { open: '11:00', close: '23:00' },
    tue: { open: '11:00', close: '23:00' },
    wed: { open: '11:00', close: '23:00' },
    thu: { open: '11:00', close: '23:00' },
    fri: { open: '11:00', close: '23:59' },
    sat: { open: '12:00', close: '23:59' },
    sun: { open: '12:00', close: '22:00' },
  };

  const seeds: Array<{
    name: string;
    description: string;
    cuisine: string[];
    min: number;
    fee: number;
    coords: [number, number];
  }> = [
    {
      name: 'Karachi Bites',
      description: 'BBQ and karahi',
      cuisine: ['Pakistani', 'BBQ'],
      min: 50000,
      fee: 15000,
      coords: [67.0299, 24.8138],
    },
    {
      name: 'Spice Route',
      description: 'Street food and rolls',
      cuisine: ['Fast Food', 'Street'],
      min: 30000,
      fee: 12000,
      coords: [67.05, 24.86],
    },
    {
      name: 'Ocean Grill',
      description: 'Seafood and grilled platters',
      cuisine: ['Seafood', 'Grill'],
      min: 80000,
      fee: 20000,
      coords: [67.08, 24.84],
    },
  ];

  for (const s of seeds) {
    const r = await restaurantModel.create({
      name: s.name,
      description: s.description,
      cuisineTypes: s.cuisine,
      city: 'Karachi',
      address: 'Seeded location, Karachi',
      location: { type: 'Point', coordinates: s.coords },
      rating: { avg: 4.5, count: 120 },
      isOpen: true,
      openingHours: hours,
      minimumOrder: s.min,
      deliveryFee: s.fee,
      estimatedDeliveryTime: 40,
      ownerId: owner._id,
      status: RestaurantStatus.ACTIVE,
    });
    const cat1 = await categoryModel.create({
      restaurantId: r._id,
      name: 'Mains',
      description: 'Main dishes',
      displayOrder: 1,
      isActive: true,
    });
    const cat2 = await categoryModel.create({
      restaurantId: r._id,
      name: 'Sides',
      description: 'Sides and drinks',
      displayOrder: 2,
      isActive: true,
    });
    const items = [
      { cat: cat1, name: 'Chicken Karahi', price: 120000 },
      { cat: cat1, name: 'Mutton Handi', price: 180000 },
      { cat: cat1, name: 'Chicken Tikka', price: 95000 },
      { cat: cat2, name: 'Naan', price: 8000 },
      { cat: cat2, name: 'Raita', price: 5000 },
    ];
    for (const it of items) {
      await itemModel.create({
        categoryId: it.cat._id,
        restaurantId: r._id,
        name: it.name,
        description: 'Seeded item',
        price: it.price,
        isAvailable: true,
        dietaryTags: [],
        options: [
          {
            groupName: 'Spice',
            isRequired: true,
            choices: [
              { name: 'Mild', price: 0 },
              { name: 'Hot', price: 0 },
            ],
          },
        ],
      });
    }
    console.log('Seeded restaurant:', s.name);
  }

  await app.close();
  console.log('Seed complete.');
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});

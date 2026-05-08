import { DocumentBuilder, OpenAPIObject } from '@nestjs/swagger';
import { INestApplication } from '@nestjs/common';
import { SwaggerModule } from '@nestjs/swagger';
import { SWAGGER_EXTRA_MODELS } from './common/swagger/swagger-extra-models';

export function buildSwaggerDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('Food Delivery API')
    .setDescription(
      [
        'FoodPanda-style backend for local development.',
        '',
        '**Response envelope:** Successful JSON responses are wrapped as `{ success: true, statusCode, timestamp, data }` by a global interceptor.',
        'Errors use `{ success: false, statusCode, timestamp, path, message }`.',
        '',
        '**Money:** Amounts are integers in **paisa** (1 PKR = 100 paisa) unless noted.',
        '',
        '**Auth:** Use `POST /auth/login` or `POST /auth/register`, then **Authorize** with `Bearer <accessToken>`.',
      ].join('\n'),
    )
    .setVersion('1.0')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      description: 'JWT from POST /auth/login or /auth/register',
    })
    .addServer('http://localhost:3000', 'Local (default PORT from .env)')
    .addTag('auth', 'Authentication')
    .addTag('users', 'Customer profile & addresses')
    .addTag('restaurants', 'Restaurant listings & search')
    .addTag('menu', 'Menu categories & items')
    .addTag('cart', 'Shopping cart')
    .addTag('orders', 'Order lifecycle')
    .addTag('payments', 'Mock payments')
    .addTag('notifications', 'In-app notifications')
    .addTag('admin', 'Admin (role: admin)')
    .build();

  return SwaggerModule.createDocument(app, config, {
    extraModels: [...SWAGGER_EXTRA_MODELS],
    operationIdFactory: (controllerKey: string, methodKey: string) =>
      `${controllerKey.replace(/Controller$/, '')}_${methodKey}`,
  });
}

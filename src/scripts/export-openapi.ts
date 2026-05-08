import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import { NestFactory } from '@nestjs/core';
import {
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import { AppModule } from '../app.module';
import { buildSwaggerDocument } from '../swagger-document';

/**
 * Writes OpenAPI 3 JSON to docs/openapi.json (requires MongoDB like the app).
 * Run: npm run openapi:export
 */
async function run() {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api');
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  await app.init();

  const document = buildSwaggerDocument(app);
  const outDir = join(process.cwd(), 'docs');
  mkdirSync(outDir, { recursive: true });
  const outFile = join(outDir, 'openapi.json');
  writeFileSync(outFile, JSON.stringify(document, null, 2), 'utf8');
  await app.close();
  console.log(`Wrote ${outFile}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

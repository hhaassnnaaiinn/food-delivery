import { Type, applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiExtraModels,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import { SuccessEnvelopeDto } from './dto/success-envelope.dto';
import { ErrorEnvelopeDto } from './dto/error-envelope.dto';

/** 200 with `{ success, statusCode, timestamp, data }` where `data` matches `model` */
export function ApiOkEnvelope<T extends Type<unknown>>(model: T, description?: string) {
  return applyDecorators(
    ApiExtraModels(SuccessEnvelopeDto, model),
    ApiOkResponse({
      description:
        description ??
        'Success. Body is wrapped by the global response interceptor.',
      schema: {
        allOf: [
          { $ref: getSchemaPath(SuccessEnvelopeDto) },
          {
            type: 'object',
            properties: {
              data: { $ref: getSchemaPath(model) },
            },
            required: ['data'],
          },
        ],
      },
    }),
  );
}

/** 200 when `data` may be `null` (e.g. no active cart) */
export function ApiOkEnvelopeNullable<T extends Type<unknown>>(
  model: T,
  description?: string,
) {
  return applyDecorators(
    ApiExtraModels(SuccessEnvelopeDto, model),
    ApiOkResponse({
      description:
        description ??
        'Success. `data` may be null when nothing exists (e.g. empty cart).',
      schema: {
        allOf: [
          { $ref: getSchemaPath(SuccessEnvelopeDto) },
          {
            type: 'object',
            properties: {
              data: {
                oneOf: [{ type: 'null' }, { $ref: getSchemaPath(model) }],
              },
            },
            required: ['data'],
          },
        ],
      },
    }),
  );
}

/** 200 with `data` as an array of `itemModel` */
export function ApiOkEnvelopeArray<T extends Type<unknown>>(
  itemModel: T,
  description?: string,
) {
  return applyDecorators(
    ApiExtraModels(SuccessEnvelopeDto, itemModel),
    ApiOkResponse({
      description:
        description ??
        'Success. `data` is an array, wrapped by the global interceptor.',
      schema: {
        allOf: [
          { $ref: getSchemaPath(SuccessEnvelopeDto) },
          {
            type: 'object',
            properties: {
              data: {
                type: 'array',
                items: { $ref: getSchemaPath(itemModel) },
              },
            },
            required: ['data'],
          },
        ],
      },
    }),
  );
}

/** 201 Created with same envelope as 200 */
export function ApiCreatedEnvelope<T extends Type<unknown>>(
  model: T,
  description?: string,
) {
  return applyDecorators(
    ApiExtraModels(SuccessEnvelopeDto, model),
    ApiCreatedResponse({
      description:
        description ??
        'Created. Body is wrapped by the global response interceptor.',
      schema: {
        allOf: [
          { $ref: getSchemaPath(SuccessEnvelopeDto) },
          {
            type: 'object',
            properties: {
              data: { $ref: getSchemaPath(model) },
            },
            required: ['data'],
          },
        ],
      },
    }),
  );
}

/** 201 when `data` is an array of `itemModel` */
export function ApiCreatedEnvelopeArray<T extends Type<unknown>>(
  itemModel: T,
  description?: string,
) {
  return applyDecorators(
    ApiExtraModels(SuccessEnvelopeDto, itemModel),
    ApiCreatedResponse({
      description:
        description ??
        'Created. `data` is an array, wrapped by the global interceptor.',
      schema: {
        allOf: [
          { $ref: getSchemaPath(SuccessEnvelopeDto) },
          {
            type: 'object',
            properties: {
              data: {
                type: 'array',
                items: { $ref: getSchemaPath(itemModel) },
              },
            },
            required: ['data'],
          },
        ],
      },
    }),
  );
}

function errorRef() {
  return { $ref: getSchemaPath(ErrorEnvelopeDto) };
}

export function ApiErrorBadRequest(description = 'Validation or business rule error') {
  return applyDecorators(
    ApiExtraModels(ErrorEnvelopeDto),
    ApiBadRequestResponse({
      description,
      schema: errorRef(),
    }),
  );
}

export function ApiErrorUnauthorized(description = 'Missing or invalid JWT') {
  return applyDecorators(
    ApiExtraModels(ErrorEnvelopeDto),
    ApiUnauthorizedResponse({
      description,
      schema: errorRef(),
    }),
  );
}

export function ApiErrorForbidden(description = 'Insufficient permissions / role') {
  return applyDecorators(
    ApiExtraModels(ErrorEnvelopeDto),
    ApiForbiddenResponse({
      description,
      schema: errorRef(),
    }),
  );
}

export function ApiErrorNotFound(description = 'Resource not found') {
  return applyDecorators(
    ApiExtraModels(ErrorEnvelopeDto),
    ApiNotFoundResponse({
      description,
      schema: errorRef(),
    }),
  );
}

export function ApiErrorConflict(description = 'Conflict (e.g. duplicate email)') {
  return applyDecorators(
    ApiExtraModels(ErrorEnvelopeDto),
    ApiConflictResponse({
      description,
      schema: errorRef(),
    }),
  );
}

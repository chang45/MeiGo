import { applyDecorators, Type } from '@nestjs/common';
import { ApiCreatedResponse, ApiExtraModels, ApiOkResponse, getSchemaPath } from '@nestjs/swagger';
import { ApiEnvelopeDto } from '../dto/api-envelope.dto';

interface EnvelopeOptions {
  description?: string;
  isArray?: boolean;
  nullable?: boolean;
}

function buildSchema(model: Type<unknown> | null, options: EnvelopeOptions): Record<string, unknown> {
  const data = !model
    ? { type: 'object', nullable: true, example: null }
    : options.isArray
      ? { type: 'array', items: { $ref: getSchemaPath(model) } }
      : options.nullable
        ? { type: 'object', nullable: true, allOf: [{ $ref: getSchemaPath(model) }] }
        : { $ref: getSchemaPath(model) };

  return {
    allOf: [
      { $ref: getSchemaPath(ApiEnvelopeDto) },
      {
        type: 'object',
        required: ['data'],
        properties: { data },
      },
    ],
  };
}

function extraModels(model: Type<unknown> | null): Array<Type<unknown>> {
  return model ? [ApiEnvelopeDto, model] : [ApiEnvelopeDto];
}

export function ApiEnvelopeOk(model: Type<unknown> | null, options: EnvelopeOptions = {}): MethodDecorator {
  return applyDecorators(
    ApiExtraModels(...extraModels(model)),
    ApiOkResponse({
      description: options.description,
      schema: buildSchema(model, options),
    }),
  );
}

export function ApiEnvelopeCreated(model: Type<unknown> | null, options: EnvelopeOptions = {}): MethodDecorator {
  return applyDecorators(
    ApiExtraModels(...extraModels(model)),
    ApiCreatedResponse({
      description: options.description,
      schema: buildSchema(model, options),
    }),
  );
}

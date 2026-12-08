/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { applyDecorators, type Type } from '@nestjs/common';
import { ApiExtraModels, ApiOperation, ApiResponse, getSchemaPath } from '@nestjs/swagger';
import type { ErrorDefinition } from 'src/utils/constants/errors.constants';

/* -------------------------------------------------------------------------- */
/*                                 Decorator                                  */
/* -------------------------------------------------------------------------- */

interface SwaggerResponseOptions {
  status: number;
  description: string;
  type?: Type<unknown>;
  isArray?: boolean;
  errors?: readonly ErrorDefinition[];
}

/** Documente la réponse de succès (dans son enveloppe) et toutes les erreurs possibles de la route. */
export function SwaggerResponse({
  status,
  description,
  type,
  isArray,
  errors = [],
}: SwaggerResponseOptions) {
  const data = type
    ? isArray
      ? { type: 'array', items: { $ref: getSchemaPath(type) } }
      : { $ref: getSchemaPath(type) }
    : { nullable: true };
  const decorators = [
    ApiOperation({ summary: description }),
    ApiResponse({
      status,
      description,
      schema: {
        properties: {
          success: { type: 'boolean', example: true },
          statusCode: { type: 'number', example: status },
          message: { type: 'string', example: description },
          data,
          timestamp: { type: 'string', format: 'date-time' },
        },
      },
    }),
  ];
  if (type) decorators.unshift(ApiExtraModels(type));
  if (errors.length) {
    decorators.push(
      ApiResponse({
        status: '4XX',
        description: errors.map((e) => `\`${e.code}\` (${e.status}) ${e.message}`).join('<br/>'),
        schema: {
          properties: {
            success: { type: 'boolean', example: false },
            error: {
              properties: {
                status: { type: 'number' },
                code: { type: 'number', enum: errors.map((e) => e.code) },
                message: { type: 'string' },
                errors: { type: 'array', items: { type: 'string' } },
                timestamp: { type: 'string', format: 'date-time' },
                path: { type: 'string' },
              },
            },
          },
        },
      }),
    );
  }
  return applyDecorators(...decorators);
}

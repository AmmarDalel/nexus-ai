/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ApiProperty } from '@nestjs/swagger';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */

export const HEALTH_STATUSES = ['ok', 'degraded'] as const;
export type HealthStatus = (typeof HEALTH_STATUSES)[number];

export const DEPENDENCY_STATUSES = ['up', 'down'] as const;
export type DependencyStatus = (typeof DEPENDENCY_STATUSES)[number];

export class HealthResponseDto {
  @ApiProperty({
    enum: HEALTH_STATUSES,
    description: '`ok` when every dependency is up, `degraded` otherwise',
    example: 'ok',
  })
  status: HealthStatus;

  @ApiProperty({ enum: DEPENDENCY_STATUSES, description: 'PostgreSQL', example: 'up' })
  database: DependencyStatus;

  @ApiProperty({ enum: DEPENDENCY_STATUSES, description: 'Redis', example: 'up' })
  redis: DependencyStatus;
}

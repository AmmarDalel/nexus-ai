/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { AppException } from 'src/common/exceptions/app.exception';
import { DatabaseService } from 'src/modules/database/database.service';
import { ERRORS } from 'src/utils/constants/errors.constants';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import type { Prisma } from 'src/utils/types';
import { mapExecutionToDto, mapWorkflowToDto } from '../automation.mapper';
import type { CreateWorkflowBodyDto, UpdateWorkflowBodyDto } from '../dto/requests/workflow.dto';
import type { ExecutionDto, WorkflowDto } from '../dto/responses/workflow.dto';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

const json = (v: unknown) => v as Prisma.InputJsonValue;

@Injectable()
export class AutomationService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(user: AuthUser): Promise<WorkflowDto[]> {
    const rows = await this.db.workflow.findMany({
      where: { tenantId: user.tenantId },
      orderBy: { createdAt: 'asc' },
    });
    return rows.map(mapWorkflowToDto);
  }

  async create(user: AuthUser, dto: CreateWorkflowBodyDto): Promise<WorkflowDto> {
    const w = await this.db.workflow.create({
      data: {
        ...dto,
        conditions: json(dto.conditions),
        actions: json(dto.actions),
        tenantId: user.tenantId,
        createdById: user.userId,
      },
    });
    return mapWorkflowToDto(w);
  }

  async update(user: AuthUser, id: string, dto: UpdateWorkflowBodyDto): Promise<WorkflowDto> {
    await this.require(user, id);
    const { conditions, actions, ...rest } = dto;
    const w = await this.db.workflow.update({
      where: { id },
      data: {
        ...rest,
        ...(conditions ? { conditions: json(conditions) } : {}),
        ...(actions ? { actions: json(actions) } : {}),
      },
    });
    return mapWorkflowToDto(w);
  }

  async remove(user: AuthUser, id: string): Promise<void> {
    await this.require(user, id);
    await this.db.workflow.delete({ where: { id } });
  }

  async executions(user: AuthUser, id: string): Promise<ExecutionDto[]> {
    await this.require(user, id);
    const rows = await this.db.execution.findMany({
      where: { workflowId: id },
      orderBy: { startedAt: 'desc' },
      take: 50,
    });
    return rows.map(mapExecutionToDto);
  }

  private async require(user: AuthUser, id: string) {
    const w = await this.db.workflow.findFirst({
      where: { id, tenantId: user.tenantId },
      select: { id: true },
    });
    if (!w) throw new AppException(ERRORS.automation.workflowNotFound);
  }
}

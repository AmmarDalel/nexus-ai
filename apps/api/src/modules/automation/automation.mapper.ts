/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { Execution, Workflow } from 'src/utils/types';
import type { WorkflowActionDto, WorkflowConditionDto } from './dto/requests/workflow.dto';
import type { ExecutionDto, WorkflowDto } from './dto/responses/workflow.dto';

/* -------------------------------------------------------------------------- */
/*                                  Mappers                                   */
/* -------------------------------------------------------------------------- */

export const mapWorkflowToDto = (w: Workflow): WorkflowDto => ({
  id: w.id,
  name: w.name,
  description: w.description,
  trigger: w.trigger,
  conditions: w.conditions as unknown as WorkflowConditionDto[],
  actions: w.actions as unknown as WorkflowActionDto[],
  enabled: w.enabled,
  updatedAt: w.updatedAt.toISOString(),
});

export const mapExecutionToDto = (e: Execution): ExecutionDto => ({
  id: e.id,
  status: e.status,
  error: e.error,
  startedAt: e.startedAt.toISOString(),
  finishedAt: e.finishedAt?.toISOString() ?? null,
});

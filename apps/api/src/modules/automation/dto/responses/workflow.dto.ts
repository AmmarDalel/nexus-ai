/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { ApiProperty } from '@nestjs/swagger';
import { ExecutionStatus } from 'src/utils/enums';
import { WorkflowActionDto, WorkflowConditionDto } from '../requests/workflow.dto';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class WorkflowDto {
  id: string;
  name: string;
  description: string | null;
  trigger: string;
  @ApiProperty({ type: [WorkflowConditionDto] }) conditions: WorkflowConditionDto[];
  @ApiProperty({ type: [WorkflowActionDto] }) actions: WorkflowActionDto[];
  enabled: boolean;
  updatedAt: string;
}

export class ExecutionDto {
  id: string;
  @ApiProperty({ enum: ExecutionStatus }) status: ExecutionStatus;
  error: string | null;
  startedAt: string;
  finishedAt: string | null;
}

/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { IsString } from 'class-validator';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class TransferOwnershipBodyDto {
  /** Membre (membershipId) qui devient propriétaire */
  @IsString() membershipId: string;
}

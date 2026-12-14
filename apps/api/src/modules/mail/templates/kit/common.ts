/* -------------------------------------------------------------------------- */
/*                               Shared sections                              */
/* -------------------------------------------------------------------------- */

import type { Translator } from '../../i18n/translator';
import { details } from './blocks';
import { describeDevice, formatDateTime, maskIp } from './format';
import type { Block } from './rich-text';

/** Where a sensitive action came from. */
export interface ClientTrace {
  /** ISO date of the action. */
  at: string;
  ip: string | null;
  userAgent: string | null;
}

/**
 * When, from which device and which address (masked), then the rows of the email (`extra`).
 * Rows nobody can tell are skipped.
 */
export function clientDetails(
  { text, locale, dir }: Translator,
  trace: ClientTrace,
  extra: [label: string, value: string][] = [],
): Block {
  const device = describeDevice(trace.userAgent);
  const ip = maskIp(trace.ip);
  const rows: [string, string][] = [[text('common.details.date'), formatDateTime(trace.at, locale)]];
  if (device) rows.push([text('common.details.device'), device]);
  if (ip) rows.push([text('common.details.ip'), ip]);
  return details([...rows, ...extra], dir);
}

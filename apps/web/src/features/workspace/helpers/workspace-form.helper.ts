/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { z } from 'zod';
import {
  SECTORS,
  SUPPORTED_LOCALES,
  TEAM_SIZES,
  WORKSPACE_WEBSITE_MAX_LENGTH,
  type UpdateWorkspaceInput,
  type WorkspaceSettings
} from '@nexus/shared';
import {
  choiceField,
  companyNameField
} from '@features/auth/helpers/validation.helper';

/* -------------------------------------------------------------------------- */
/*                                   Schema                                   */
/* -------------------------------------------------------------------------- */

// Messages are i18n keys; bounds mirror UpdateWorkspaceRequestDto.

const V = 'workspace.validation';

const isWebUrl = (value: string) => {
  try {
    const url = new URL(value);
    return (
      (url.protocol === 'https:' || url.protocol === 'http:') &&
      url.hostname.includes('.')
    );
  } catch {
    return false;
  }
};

/** Optional text: empty means "none" and is sent as null. */
const optionalText = (max: number, isValid: (value: string) => boolean) =>
  z
    .string()
    .trim()
    .max(max, `${V}.tooLong`)
    .refine((value) => value === '' || isValid(value), {
      message: `${V}.invalid`
    });

export const getWorkspaceFormSchema = () =>
  z.object({
    name: companyNameField(),
    sector: choiceField(SECTORS),
    teamSize: choiceField(TEAM_SIZES),
    timezone: z.string().min(1, `${V}.required`),
    defaultLocale: z.enum(SUPPORTED_LOCALES),
    website: optionalText(WORKSPACE_WEBSITE_MAX_LENGTH, isWebUrl),
    supportEmail: optionalText(
      254,
      (value) => z.email().safeParse(value).success
    )
  });

export type WorkspaceFormValues = z.infer<
  ReturnType<typeof getWorkspaceFormSchema>
>;

/* -------------------------------------------------------------------------- */
/*                                  Mapping                                   */
/* -------------------------------------------------------------------------- */

export const toWorkspaceFormValues = (
  settings: WorkspaceSettings
): WorkspaceFormValues => ({
  name: settings.name,
  sector: settings.sector,
  teamSize: settings.teamSize,
  timezone: settings.timezone,
  defaultLocale: settings.defaultLocale,
  website: settings.website ?? '',
  supportEmail: settings.supportEmail ?? ''
});

/** Only what changed, so a save never overwrites a field edited elsewhere in the meantime. */
export function toWorkspaceUpdate(
  values: WorkspaceFormValues,
  settings: WorkspaceSettings
): UpdateWorkspaceInput {
  const initial = toWorkspaceFormValues(settings);
  const input: UpdateWorkspaceInput = {};
  if (values.name !== initial.name) input.name = values.name;
  if (values.sector !== initial.sector) input.sector = values.sector;
  if (values.teamSize !== initial.teamSize) input.teamSize = values.teamSize;
  if (values.timezone !== initial.timezone) input.timezone = values.timezone;
  if (values.defaultLocale !== initial.defaultLocale)
    input.defaultLocale = values.defaultLocale;
  if (values.website !== initial.website)
    input.website = values.website || null;
  if (values.supportEmail !== initial.supportEmail)
    input.supportEmail = values.supportEmail || null;
  return input;
}

/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { Sector, SupportedLocale, TeamSize, WorkspaceStatus } from './auth';

/* -------------------------------------------------------------------------- */
/*                                   Limits                                   */
/* -------------------------------------------------------------------------- */

/** Company name: same bounds at sign-up and in the settings. */
export const WORKSPACE_NAME_LENGTH = { min: 2, max: 80 } as const;

export const WORKSPACE_WEBSITE_MAX_LENGTH = 255;

/**
 * Logo upload. The API re-encodes every file into a square WebP: what it accepts is checked from
 * the decoded image, never trusted from the file name or the declared type. SVG is refused: it
 * can carry scripts.
 */
export const WORKSPACE_LOGO = {
  maxBytes: 2 * 1024 * 1024,
  minPixels: 128,
  outputPixels: 512,
  mimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
} as const;

/* -------------------------------------------------------------------------- */
/*                                  Contracts                                 */
/* -------------------------------------------------------------------------- */

/** Subscription as far as the platform knows it today: status and trial, no billing yet. */
export interface WorkspaceSubscription {
  status: WorkspaceStatus;
  trialEndsAt: string | null;
}

/** GET /workspace: identity and general information of the company. */
export interface WorkspaceSettings {
  id: string;
  name: string;
  /**
   * Absolute URL of the logo on the image CDN, or null. Each upload gets a new file name, so the
   * image can be cached forever.
   */
  logoUrl: string | null;
  sector: Sector;
  teamSize: TeamSize;
  /** IANA time zone, e.g. Europe/Paris. */
  timezone: string;
  defaultLocale: SupportedLocale;
  website: string | null;
  supportEmail: string | null;
  subscription: WorkspaceSubscription;
  createdAt: string;
}

/** PATCH /workspace: only the fields sent change; null clears an optional field. */
export interface UpdateWorkspaceInput {
  name?: string;
  sector?: Sector;
  teamSize?: TeamSize;
  timezone?: string;
  defaultLocale?: SupportedLocale;
  website?: string | null;
  supportEmail?: string | null;
}

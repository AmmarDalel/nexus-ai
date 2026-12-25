/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { Permission } from './permissions';
import type { MemberStatus, WorkspaceRole } from './roles';

/* -------------------------------------------------------------------------- */
/*                               Password policy                              */
/* -------------------------------------------------------------------------- */

// Same rules on both sides: the form shows them live, the API enforces them.
export const PASSWORD_MIN_LENGTH = 8;
/** Upper bound against hashing very long inputs (denial of service). */
export const PASSWORD_MAX_LENGTH = 128;

export const PASSWORD_RULES = [
  { id: 'length', test: (v: string) => v.length >= PASSWORD_MIN_LENGTH },
  { id: 'uppercase', test: (v: string) => /[A-Z]/.test(v) },
  { id: 'digit', test: (v: string) => /\d/.test(v) },
  { id: 'symbol', test: (v: string) => /[^A-Za-z0-9]/.test(v) },
] as const;
export type PasswordRuleId = (typeof PASSWORD_RULES)[number]['id'];

/** Rules the password does not meet yet (empty array = valid). */
export function failedPasswordRules(password: string): PasswordRuleId[] {
  return PASSWORD_RULES.filter((rule) => !rule.test(password)).map((rule) => rule.id);
}

export function isStrongPassword(password: string): boolean {
  return password.length <= PASSWORD_MAX_LENGTH && failedPasswordRules(password).length === 0;
}

/* -------------------------------------------------------------------------- */
/*                                Display names                               */
/* -------------------------------------------------------------------------- */

// Person and workspace names are repeated in emails sent under our domain (invitations, sign-up
// confirmations): they must not carry links, addresses or markup that would turn them into phishing.
const FORBIDDEN_IN_DISPLAY_NAME = [
  /[\p{Cc}‪-‮⁦-⁩]/u, // control characters, bidirectional overrides
  /[<>]/, // markup
  /:\/\/|\bwww\./i, // links
  /@/, // email addresses
] as const;

export function isSafeDisplayName(value: string): boolean {
  return !FORBIDDEN_IN_DISPLAY_NAME.some((pattern) => pattern.test(value));
}

/* -------------------------------------------------------------------------- */
/*                               Workspace profile                            */
/* -------------------------------------------------------------------------- */

export const TEAM_SIZES = ['SIZE_1_10', 'SIZE_11_50', 'SIZE_51_200', 'SIZE_201_PLUS'] as const;
export type TeamSize = (typeof TEAM_SIZES)[number];

export const SECTORS = [
  'ONLINE_EDUCATION',
  'ECOMMERCE',
  'SAAS',
  'FINANCIAL_SERVICES',
  'HEALTH_WELLNESS',
  'OTHER',
] as const;
export type Sector = (typeof SECTORS)[number];

export const WORKSPACE_STATUSES = ['TRIAL', 'ACTIVE', 'SUSPENDED', 'DEACTIVATED'] as const;
export type WorkspaceStatus = (typeof WORKSPACE_STATUSES)[number];

/** Interface languages; emails fall back to French when a language has no template. */
export const SUPPORTED_LOCALES = ['fr', 'en', 'ar'] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export function isSupportedLocale(value: unknown): value is SupportedLocale {
  return (SUPPORTED_LOCALES as readonly unknown[]).includes(value);
}

/** Free trial granted at sign-up. */
export const TRIAL_DURATION_DAYS = 14;

/* -------------------------------------------------------------------------- */
/*                                  Sessions                                  */
/* -------------------------------------------------------------------------- */

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  locale: string;
}

export interface SessionWorkspace {
  id: string;
  name: string;
  /** Absolute URL of the logo (see WorkspaceSettings.logoUrl), or null. */
  logoUrl: string | null;
  status: WorkspaceStatus;
  trialEndsAt: string | null;
}

/** Who is signed in, where, and what they may do (GET /auth/me). */
export interface WorkspaceSession {
  user: SessionUser;
  workspace: SessionWorkspace;
  role: WorkspaceRole;
  memberStatus: MemberStatus;
  permissions: Permission[];
}

/**
 * Short-lived access token, kept in memory by the app (never in localStorage) and renewed on the
 * first 401. The refresh token travels only in an httpOnly cookie.
 */
export interface AccessToken {
  accessToken: string;
}

/**
 * Sign-up answer: identical whether the address is new or already registered (no account
 * enumeration). The address is the one the verification link was sent to, normalized.
 */
export interface SignUpResult {
  email: string;
}

/**
 * Password reset answer: where the confirmation email went, masked ("i•••s@lumen.fr"). Enough for
 * the owner to recognize the account, nothing more for whoever reads the screen.
 */
export interface PasswordResetResult {
  emailHint: string;
}

export interface SignedInWorkspace extends AccessToken {
  session: WorkspaceSession;
}

export interface PlatformAdminProfile {
  id: string;
  name: string;
  email: string;
}

export interface SignedInPlatform extends AccessToken {
  admin: PlatformAdminProfile;
}

/** First step of the platform sign-in: a code is emailed, then verified with this challenge. */
export interface PlatformSignInChallenge {
  challengeId: string;
  /** Lifetime of the emailed code, in seconds. */
  expiresIn: number;
}

/* -------------------------------------------------------------------------- */
/*                                 Email links                                */
/* -------------------------------------------------------------------------- */

/** Web app pages opened from emails: the API builds the links, the app serves the pages. */
export const AUTH_LINK_PATHS = {
  signIn: '/auth/sign-in',
  forgotPassword: '/auth/forgot-password',
  verifyEmail: '/auth/verify-email',
  resetPassword: '/auth/reset-password',
  acceptInvitation: '/auth/invitation',
} as const;

/** Lifetime of the links sent by email: the API enforces it, the app tells the user. */
export const AUTH_LINK_TTL = {
  signUpHours: 24,
  passwordResetMinutes: 30,
} as const;

/* -------------------------------------------------------------------------- */
/*                                    CSRF                                    */
/* -------------------------------------------------------------------------- */

/**
 * Header required on cookie-authenticated calls (refresh, sign-out). A cross-site form cannot set
 * it and a cross-origin script needs a CORS preflight to send it: a cheap, robust CSRF barrier.
 */
export const CSRF_HEADER = 'x-nexus-csrf';
export const CSRF_HEADER_VALUE = '1';

/* -------------------------------------------------------------------------- */
/*                                  Security                                  */
/* -------------------------------------------------------------------------- */

export const ACCESS_TOKEN_TTL = '15m';
export const PLATFORM_TOKEN_TTL = '8h';
export const REFRESH_TOKEN_TTL_DAYS = 30;
export const REFRESH_TOKEN_COOKIE = 'refresh_token';
export const DEVICE_COOKIE = 'nx_device';

/** Durée de validité des liens et codes à usage unique, en minutes. */
export const ONE_TIME_TOKEN_TTL_MINUTES = {
  EMAIL_VERIFICATION: 15,
  LOGIN_LINK: 15,
  PASSWORD_RESET: 30,
  PLATFORM_LOGIN: 10,
} as const;

export const INVITATION_TTL_DAYS = 7;
export const TRIAL_DAYS = 14;
export const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

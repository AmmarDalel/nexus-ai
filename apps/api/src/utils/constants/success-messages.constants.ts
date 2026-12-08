/* -------------------------------------------------------------------------- */
/*                              Success messages                              */
/* -------------------------------------------------------------------------- */

// One domain per module: SUCCESS_MESSAGES.<domain>.<ACTION>, read by @ResponseMessage().
export const SUCCESS_MESSAGES = {
  common: { HEALTH: 'Service is healthy' },
} as const;

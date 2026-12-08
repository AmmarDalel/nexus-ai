/** BullMQ queues. Each module adds its own here (inbound messages, AI replies, indexing…). */
export const QUEUES = {
  MAIL: 'mail',
} as const;

export const ALL_QUEUES = Object.values(QUEUES);

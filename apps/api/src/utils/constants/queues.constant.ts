export const QUEUES = {
  INBOUND: 'inbound-messages',
  OUTBOUND: 'outbound-messages',
  AI_REPLY: 'ai-replies',
  KNOWLEDGE_INGEST: 'knowledge-ingest',
  AUTOMATION: 'automations',
  MAIL: 'mail',
} as const;

export const ALL_QUEUES = Object.values(QUEUES);

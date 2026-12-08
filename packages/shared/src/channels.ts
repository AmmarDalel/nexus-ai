export const CHANNELS = ['INSTAGRAM', 'MESSENGER', 'WHATSAPP', 'WEB_CHAT'] as const;
export type Channel = (typeof CHANNELS)[number];

export const CHANNEL_META: Record<Channel, { label: string; color: string }> = {
  INSTAGRAM: { label: 'Instagram', color: '#e1306c' },
  MESSENGER: { label: 'Messenger', color: '#0a7cff' },
  WHATSAPP: { label: 'WhatsApp', color: '#25d366' },
  WEB_CHAT: { label: 'Chat du site', color: '#0f766e' },
};

export const CONNECTION_STATUSES = [
  'CONNECTED',
  'PENDING_REVIEW',
  'ERROR',
  'DISCONNECTED',
] as const;
export type ConnectionStatus = (typeof CONNECTION_STATUSES)[number];

/** WhatsApp : hors de la fenêtre de 24 h, seul un template approuvé peut être envoyé. */
export const WHATSAPP_SERVICE_WINDOW_HOURS = 24;

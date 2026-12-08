import type { Channel } from './channels';

export const SENDER_TYPES = ['CONTACT', 'AGENT', 'AI', 'SYSTEM'] as const;
export type SenderType = (typeof SENDER_TYPES)[number];

export const MESSAGE_STATUSES = [
  'RECEIVED',
  'QUEUED',
  'SENT',
  'DELIVERED',
  'READ',
  'FAILED',
] as const;
export type MessageStatus = (typeof MESSAGE_STATUSES)[number];

export interface NormalizedAttachment {
  kind: 'image' | 'video' | 'audio' | 'file';
  url: string;
  mimeType?: string;
}

/** Format commun d'un message entrant, quel que soit le canal d'origine. */
export interface NormalizedMessage {
  channel: Channel;
  /** Compte de l'entreprise sur le canal (page, compte IG, numéro WhatsApp…). */
  externalAccountId: string;
  externalMessageId: string;
  /** Identifiant du client final sur ce canal. */
  externalContactId: string;
  contactName?: string;
  contactHandle?: string;
  text?: string;
  attachments?: NormalizedAttachment[];
  sentAt: string;
}

export interface OutgoingMessage {
  channel: Channel;
  externalAccountId: string;
  recipientExternalId: string;
  text?: string;
  /** WhatsApp, hors fenêtre de 24 h. */
  template?: { name: string; language: string; params: string[] };
}

export interface SendResult {
  ok: boolean;
  externalMessageId?: string;
  error?: string;
}

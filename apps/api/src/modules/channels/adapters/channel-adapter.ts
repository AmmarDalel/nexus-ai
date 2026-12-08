/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { Channel, NormalizedMessage, OutgoingMessage, SendResult } from '@nexus/shared';
import type { Request } from 'express';
import type { ChannelConnection } from 'src/utils/types';

/* -------------------------------------------------------------------------- */
/*                                  Contrat                                   */
/* -------------------------------------------------------------------------- */

/** Contexte d'une connexion (jetons déchiffrés), passé à chaque appel sortant. */
export interface AdapterContext {
  connection: ChannelConnection;
  credentials: Record<string, string>;
}

/**
 * Contrat commun à tous les canaux (cf. spécifications).
 * Ajouter un canal = écrire un adaptateur et l'enregistrer dans ChannelRegistry.
 */
export interface ChannelAdapter {
  readonly channel: Channel;
  connect(ctx: AdapterContext): Promise<void>;
  verifyWebhook(request: Request): Promise<boolean>;
  normalizeWebhook(payload: unknown): Promise<NormalizedMessage[]>;
  sendMessage(message: OutgoingMessage, ctx: AdapterContext): Promise<SendResult>;
  disconnect(ctx: AdapterContext): Promise<void>;
}

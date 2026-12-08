import { SetMetadata } from '@nestjs/common';

export const RESPONSE_MESSAGE_KEY = 'responseMessage';
export const RAW_RESPONSE_KEY = 'rawResponse';

/** Message de l'enveloppe de succès. */
export const ResponseMessage = (message: string) => SetMetadata(RESPONSE_MESSAGE_KEY, message);

/** Réponse renvoyée telle quelle, sans enveloppe (ex. hub.challenge des webhooks Meta). */
export const RawResponse = () => SetMetadata(RAW_RESPONSE_KEY, true);

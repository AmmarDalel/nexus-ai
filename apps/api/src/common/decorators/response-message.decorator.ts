import { SetMetadata } from '@nestjs/common';

export const RESPONSE_MESSAGE_KEY = 'responseMessage';
export const RAW_RESPONSE_KEY = 'rawResponse';

/** Message of the success envelope. */
export const ResponseMessage = (message: string) => SetMetadata(RESPONSE_MESSAGE_KEY, message);

/** Response returned as is, without envelope (e.g. hub.challenge of Meta webhooks). */
export const RawResponse = () => SetMetadata(RAW_RESPONSE_KEY, true);

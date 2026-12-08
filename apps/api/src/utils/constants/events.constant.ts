/* -------------------------------------------------------------------------- */
/*                               Domain events                                */
/* -------------------------------------------------------------------------- */

// Modules communicate through events (EventEmitter2), never by importing each other's services.
// Example: MESSAGE_RECEIVED: 'message.received', with its payload interface next to it.
export const DOMAIN_EVENTS = {} as const;

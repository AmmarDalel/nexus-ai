/* -------------------------------------------------------------------------- */
/*                               Domain events                                */
/* -------------------------------------------------------------------------- */

// Modules communicate through events (EventEmitter2), never by importing each other's services.
// Example: MESSAGE_RECEIVED: 'message.received', with its payload interface next to it.
export const DOMAIN_EVENTS = {
  /** Sessions revoked, or the access behind them changed (role, status): re-check them. */
  SESSION_ACCESS_CHANGED: 'auth.session-access-changed',
} as const;

export interface SessionAccessChangedEvent {
  /** Session family ids (the "sid" claim of the access tokens). */
  familyIds: string[];
}

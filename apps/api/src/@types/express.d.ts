import type { RequestAuth } from 'src/utils/interfaces/auth.interface';

declare global {
  namespace Express {
    interface Request {
      /** Set by the global AuthGuard on authenticated routes. */
      auth?: RequestAuth;
    }
  }
}

export {};

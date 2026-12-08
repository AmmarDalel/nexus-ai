/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

import type { WorkspaceRole } from 'src/utils/enums';

/** Payload de l'access token d'un espace client. */
export interface AccessTokenPayload {
  sub: string;
  tid: string;
  mid: string;
  role: WorkspaceRole;
  iat?: number;
}

/** Payload du refresh token (sid = identifiant de la ligne RefreshToken). */
export interface RefreshTokenPayload {
  sub: string;
  tid: string;
  sid: string;
}

export interface PlatformTokenPayload {
  sub: string;
  typ: 'platform';
}

/** Utilisateur authentifié attaché à req.user par JwtStrategy. */
export interface AuthUser {
  userId: string;
  tenantId: string;
  membershipId: string;
  role: WorkspaceRole;
  email: string;
}

export interface PlatformAdminUser {
  adminId: string;
  email: string;
}

/** Résultat de RefreshTokenStrategy. */
export interface RefreshUser {
  userId: string;
  tenantId: string;
  refreshTokenId: string;
}

/** Contexte client utilisé pour les sessions et les appareils de confiance. */
export interface ClientMeta {
  deviceId?: string;
  ip?: string;
  userAgent?: string;
}

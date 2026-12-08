import type { Channel } from './channels';
import type { AiMode, ConversationStatus, Priority } from './conversations';
import type { MessageStatus, SenderType } from './messages';
import type { Permission } from './permissions';
import type { Plan, TenantStatus } from './plans';
import type { MemberStatus, WorkspaceRole } from './roles';

/* -------------------------------------------------------------------------- */
/*                         Enveloppes de réponse de l'API                     */
/* -------------------------------------------------------------------------- */

/** Toute réponse de succès (SuccessResponseInterceptor). */
export interface ApiSuccessResponse<T> {
  success: true;
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
}

/** Toute réponse d'erreur (HttpExceptionFilter). */
export interface ApiErrorResponseBody {
  success: false;
  error: {
    status: number;
    code: number;
    message: string;
    /** Messages de validation (code 1003). */
    errors?: string[];
    timestamp: string;
    path: string;
    stack?: string;
  };
}

export interface PageInfo {
  currentPage: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface Paginated<T> {
  pageInfo: PageInfo;
  nodes: T[];
}

/* -------------------------------------------------------------------------- */
/*                                  Sessions                                  */
/* -------------------------------------------------------------------------- */

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
}

export interface WorkspaceSession {
  user: SessionUser;
  tenant: { id: string; name: string; slug: string; plan: Plan; status: TenantStatus };
  role: WorkspaceRole;
  permissions: Permission[];
}

export interface PlatformSession {
  admin: SessionUser;
}

export type SignInResponse =
  | { status: 'AUTHENTICATED'; accessToken: string; session: WorkspaceSession }
  | { status: 'LOGIN_LINK_SENT'; maskedEmail: string; expiresInSeconds: number };

export interface SignUpResponse {
  status: 'VERIFY_EMAIL';
  maskedEmail: string;
}

export interface PlatformSignInResponse {
  status: 'CODE_SENT';
  maskedEmail: string;
}

export interface PlatformAuthenticatedResponse {
  accessToken: string;
  session: PlatformSession;
}

export interface RefreshTokensResponse {
  accessToken: string;
}

/* -------------------------------------------------------------------------- */
/*                                   Inbox                                    */
/* -------------------------------------------------------------------------- */

export interface ConversationListItem {
  id: string;
  channel: Channel;
  status: ConversationStatus;
  priority: Priority;
  aiMode: AiMode;
  subject: string | null;
  lastMessageAt: string;
  lastMessagePreview: string | null;
  contact: { id: string; name: string };
  assignee: { id: string; name: string } | null;
}

export interface MessageItem {
  id: string;
  senderType: SenderType;
  senderName: string | null;
  body: string | null;
  status: MessageStatus;
  isInternalNote: boolean;
  createdAt: string;
}

/* -------------------------------------------------------------------------- */
/*                                   Équipe                                   */
/* -------------------------------------------------------------------------- */

export interface MemberItem {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: WorkspaceRole;
  status: MemberStatus;
  lastActiveAt: string | null;
}

/* -------------------------------------------------------------------------- */
/*                                Statistiques                                */
/* -------------------------------------------------------------------------- */

export interface AnalyticsOverview {
  range: { from: string; to: string };
  conversations: { total: number; open: number; pending: number; resolved: number };
  messages: { received: number; sent: number };
  ai: { autoReplies: number; resolutionRate: number; transferRate: number };
  firstResponseSeconds: number | null;
  byChannel: Array<{ channel: Channel; conversations: number }>;
}

/* -------------------------------------------------------------------------- */
/*                         Console Nexus AI (plateforme)                      */
/* -------------------------------------------------------------------------- */

export interface PlatformWorkspaceItem {
  id: string;
  name: string;
  slug: string;
  plan: Plan;
  status: TenantStatus;
  owner: { name: string; email: string } | null;
  members: number;
  createdAt: string;
}

export interface PlatformOverview {
  workspaces: { total: number; active: number; trial: number; suspended: number };
  users: number;
  mrrCents: number;
  aiConversations30d: number;
  aiCostMicros30d: number;
}

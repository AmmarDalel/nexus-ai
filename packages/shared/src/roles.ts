/** Rôles d'un membre à l'intérieur d'un workspace (entreprise cliente). */
export const WORKSPACE_ROLES = ['OWNER', 'ADMIN', 'SUPERVISOR', 'AGENT'] as const;
export type WorkspaceRole = (typeof WORKSPACE_ROLES)[number];

/** Rôles qu'un Owner ou un Admin peut attribuer (la propriété se transfère, elle ne s'attribue pas). */
export const ASSIGNABLE_ROLES = ['ADMIN', 'SUPERVISOR', 'AGENT'] as const;
export type AssignableRole = (typeof ASSIGNABLE_ROLES)[number];

export const ROLE_LABELS: Record<WorkspaceRole, string> = {
  OWNER: 'Owner',
  ADMIN: 'Admin',
  SUPERVISOR: 'Supervisor',
  AGENT: 'Agent',
};

export const ROLE_DESCRIPTIONS: Record<WorkspaceRole, string> = {
  OWNER: 'Contrôle total de l’espace, de l’abonnement et de la facturation',
  ADMIN:
    'Gère les opérations au quotidien : membres, canaux, assistants IA, base de connaissances, automatisations, conversations et statistiques',
  SUPERVISOR:
    'Supervise son équipe : affecte les conversations, suit les performances, contrôle l’IA',
  AGENT: 'Répond aux conversations qui lui sont attribuées, avec l’aide du Copilot',
};

export const MEMBER_STATUSES = ['ACTIVE', 'INVITED', 'SUSPENDED'] as const;
export type MemberStatus = (typeof MEMBER_STATUSES)[number];

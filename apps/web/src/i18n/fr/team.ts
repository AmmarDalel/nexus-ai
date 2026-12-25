/* -------------------------------------------------------------------------- */
/*                           Translations FR · Team                           */
/* -------------------------------------------------------------------------- */

import { ROLE_LABELS } from '@nexus/shared';

export const TEAM_FR = {
  title: 'Équipe et accès',
  description:
    'Gérez les membres de votre équipe et contrôlez leurs accès à la plateforme.',
  invite: 'Inviter des membres',
  you: 'Vous',
  roles: ROLE_LABELS.fr,
  roleDescriptions: {
    OWNER: 'Contrôle total de l’espace, de l’abonnement et de la facturation',
    ADMIN:
      'Gère les opérations au quotidien : membres, canaux, IA, base de connaissances, automatisations et statistiques',
    SUPERVISOR:
      'Supervise son équipe : affecte les conversations et suit les performances',
    AGENT:
      'Répond aux conversations qui lui sont attribuées, avec l’aide du Copilot'
  },
  status: {
    ACTIVE: 'Actif',
    SUSPENDED: 'Suspendu',
    INVITED: 'Invité',
    EXPIRED: 'Invitation expirée'
  },
  sections: {
    label: 'Sections de l’équipe',
    members: 'Membres',
    workspace: 'Espace de travail',
    roles: 'Rôles',
    plan: 'Plan et facturation'
  },
  stats: {
    label: 'Résumé de l’équipe',
    filtered: 'Filtré',
    menu: 'Options : {{label}}',
    filterBy: 'Filtrer la liste : {{status}}',
    active_one: 'Membre actif',
    active_other: 'Membres actifs',
    ofTotal: 'sur {{count}}',
    showActive: 'Afficher les membres actifs',
    invited_one: 'Invitation en attente',
    invited_other: 'Invitations en attente',
    showInvitations: 'Afficher les invitations',
    resendAll: 'Renvoyer toutes',
    sent: 'Envoyée {{when}}',
    resend: 'Renvoyer',
    noInvitation: 'Aucune invitation en cours',
    inviteShort: 'Inviter',
    suspended_one: 'Compte suspendu',
    suspended_other: 'Comptes suspendus',
    showSuspended: 'Afficher les comptes suspendus',
    reactivateAll: 'Réactiver tous',
    seen: 'Vu {{when}}',
    allActive: 'Tous les comptes sont actifs',
    roles: 'Répartition des rôles',
    members_one: 'membre',
    members_other: 'membres',
    showRoles: 'Voir les rôles'
  },
  filters: {
    search: 'Rechercher un membre…',
    role: 'Filtrer par rôle',
    allRoles: 'Tous les rôles',
    status: 'Filtrer par statut',
    allStatuses: 'Tous les statuts',
    reset: 'Réinitialiser les filtres'
  },
  view: {
    label: 'Mode d’affichage',
    list: 'Liste',
    grid: 'Grille'
  },
  table: {
    caption: 'Membres de l’espace',
    member: 'Membre',
    role: 'Rôle',
    status: 'Statut',
    lastActivity: 'Dernière activité',
    actions: 'Actions'
  },
  activity: {
    invitedBy: 'Invité par {{name}}',
    never: 'Jamais connecté',
    invited: 'Invité {{when}}',
    expired: 'Lien expiré'
  },
  pagination: {
    label: 'Pagination',
    range_one: 'Affichage de {{from}} à {{to}} sur {{count}} membre',
    range_other: 'Affichage de {{from}} à {{to}} sur {{count}} membres',
    previous: 'Page précédente',
    next: 'Page suivante',
    page: 'Page {{page}}'
  },
  empty: {
    title: 'Aucun membre trouvé',
    description: 'Modifiez la recherche ou les filtres.'
  },
  loadError: {
    title: 'Impossible de charger l’équipe',
    description: 'Vérifiez votre connexion puis réessayez.'
  },
  actions: {
    menu: 'Actions pour {{name}}',
    open: 'Voir le profil',
    changeRole: 'Changer le rôle',
    suspend: 'Suspendre',
    reactivate: 'Réactiver',
    remove: 'Retirer de l’espace',
    resend: 'Renvoyer l’invitation',
    revoke: 'Annuler l’invitation'
  },
  inviteDialog: {
    title: 'Inviter des membres',
    description: 'Ils reçoivent un lien valable {{days}} jours.',
    emails: 'Emails, séparés par des virgules',
    emailsPlaceholder: 'karim@entreprise.com, sara@entreprise.com',
    emailsHint: 'Jusqu’à {{max}} adresses à la fois.',
    role: 'Rôle',
    submit: 'Envoyer les invitations',
    pending: 'Envoi…',
    required: 'Saisissez au moins une adresse.',
    invalid: 'Adresse invalide : {{emails}}',
    tooMany: 'Pas plus de {{max}} adresses à la fois.',
    sent_one: 'Invitation envoyée à {{email}}.',
    sent_other: '{{count}} invitations envoyées.',
    failed: 'Non envoyée à {{email}} : {{reason}}'
  },
  roleDialog: {
    title: 'Changer le rôle',
    note: 'Le nouveau rôle s’applique immédiatement, sur tous ses appareils.',
    submit: 'Enregistrer',
    pending: 'Enregistrement…',
    success: '{{name}} est maintenant {{role}}.'
  },
  confirm: {
    suspend: {
      title: 'Suspendre {{name}} ?',
      description:
        '<b>{{name}}</b> ne pourra plus se connecter et ses sessions sont fermées immédiatement. Vous pourrez réactiver son accès à tout moment.',
      confirm: 'Suspendre',
      success: 'L’accès de {{name}} est suspendu.'
    },
    reactivate: {
      title: 'Réactiver {{name}} ?',
      description:
        '<b>{{name}}</b> pourra de nouveau se connecter, avec le rôle qu’il avait.',
      confirm: 'Réactiver',
      success: 'L’accès de {{name}} est rétabli.'
    },
    remove: {
      title: 'Retirer {{name}} ?',
      description:
        '<b>{{name}}</b> perd l’accès immédiatement et son compte est supprimé. Cette action est définitive.',
      confirm: 'Retirer',
      success: '{{name}} a été retiré de l’espace.'
    },
    revoke: {
      title: 'Annuler l’invitation ?',
      description: 'Le lien envoyé à <b>{{email}}</b> ne fonctionnera plus.',
      confirm: 'Annuler l’invitation',
      success: 'Invitation annulée.'
    },
    keep: 'Retour',
    pending: 'Un instant…'
  },
  resent: 'Invitation renvoyée à {{email}}.',
  time: {
    standalone: {
      now: 'Maintenant',
      minutes: 'Il y a {{count}} min',
      hours: 'Il y a {{count}} h',
      yesterday: 'Hier',
      days: 'Il y a {{count}} j',
      date: '{{date}}'
    },
    inline: {
      now: 'à l’instant',
      minutes: 'il y a {{count}} min',
      hours: 'il y a {{count}} h',
      yesterday: 'hier',
      days: 'il y a {{count}} j',
      date: 'le {{date}}'
    }
  },
  grid: {
    since: 'Depuis le {{date}}',
    expires: 'Expire le {{date}}'
  },
  selection: {
    label: 'Actions sur la sélection',
    count_one: '{{count}} sélectionné',
    count_other: '{{count}} sélectionnés',
    all: 'Tout sélectionner',
    row: 'Sélectionner {{name}}',
    changeRole: 'Changer le rôle…',
    resend: 'Renvoyer',
    remove: 'Retirer',
    clear: 'Annuler la sélection'
  },
  bulk: {
    namesAndOthers_one: '{{names}} et {{count}} autre',
    namesAndOthers_other: '{{names}} et {{count}} autres',
    failed_one: '{{count}} action n’a pas abouti : {{reason}}',
    failed_other: '{{count}} actions n’ont pas abouti : {{reason}}',
    suspend: {
      title_one: 'Suspendre {{count}} membre ?',
      title_other: 'Suspendre {{count}} membres ?',
      description_one:
        'Ce membre ne pourra plus se connecter et ses sessions sont fermées immédiatement. Vous pourrez réactiver son accès à tout moment.',
      description_other:
        'Ces membres ne pourront plus se connecter et leurs sessions sont fermées immédiatement. Vous pourrez réactiver leur accès à tout moment.',
      confirm: 'Suspendre',
      success_one: '{{count}} accès suspendu.',
      success_other: '{{count}} accès suspendus.'
    },
    reactivate: {
      title_one: 'Réactiver {{count}} compte ?',
      title_other: 'Réactiver {{count}} comptes ?',
      description_one:
        'Ce membre pourra de nouveau se connecter, avec le rôle qu’il avait.',
      description_other:
        'Ces membres pourront de nouveau se connecter, avec le rôle qu’ils avaient.',
      confirm: 'Réactiver',
      success_one: '{{count}} accès rétabli.',
      success_other: '{{count}} accès rétablis.'
    },
    remove: {
      title_one: 'Retirer {{count}} personne ?',
      title_other: 'Retirer {{count}} personnes ?',
      description_one:
        'L’accès est retiré immédiatement : un membre voit son compte supprimé, une invitation est annulée. Cette action est définitive.',
      description_other:
        'Les accès sont retirés immédiatement : les membres voient leur compte supprimé, les invitations sont annulées. Cette action est définitive.',
      confirm: 'Retirer',
      success_one: '{{count}} personne retirée de l’espace.',
      success_other: '{{count}} personnes retirées de l’espace.'
    },
    changeRole: {
      title_one: 'Passer {{count}} membre en {{role}} ?',
      title_other: 'Passer {{count}} membres en {{role}} ?',
      description_one:
        'Le nouveau rôle s’applique immédiatement, sur tous ses appareils.',
      description_other:
        'Le nouveau rôle s’applique immédiatement, sur tous leurs appareils.',
      confirm: 'Changer le rôle',
      success_one: '{{count}} membre est maintenant {{role}}.',
      success_other: '{{count}} membres sont maintenant {{role}}.'
    },
    resend: {
      title_one: 'Renvoyer {{count}} invitation ?',
      title_other: 'Renvoyer {{count}} invitations ?',
      description_one: 'Un nouveau lien est envoyé à cette adresse.',
      description_other: 'Un nouveau lien est envoyé à chaque adresse.',
      confirm: 'Renvoyer',
      success_one: '{{count}} invitation renvoyée.',
      success_other: '{{count}} invitations renvoyées.'
    }
  },
  detail: {
    back: 'Membres',
    memberSince: 'Membre depuis le {{date}}',
    selfNote: 'C’est votre compte : un autre administrateur gère votre accès.',
    suspendedTitle: 'Accès suspendu',
    suspendedDescription:
      'Ce membre ne peut plus se connecter. Ses données et son historique sont conservés.',
    tabs: {
      label: 'Détails du membre',
      info: 'Informations',
      permissions: 'Permissions',
      activity: 'Activité récente'
    },
    info: {
      title: 'Informations',
      description: 'Identité, accès et sécurité du compte.',
      profile: 'Profil',
      access: 'Accès et sécurité',
      name: 'Nom complet',
      email: 'Email',
      joinedAt: 'Membre depuis',
      role: 'Rôle',
      signInMethod: 'Méthode de connexion',
      password: 'Email et mot de passe',
      lastActivity: 'Dernière activité'
    },
    activity: {
      title: 'Activité récente',
      description:
        'Connexions, changements de rôle et d’accès, du plus récent au plus ancien.',
      empty: 'Aucune activité pour le moment',
      error: 'Impossible de charger l’activité',
      by: 'par {{name}}',
      types: {
        CREATED_WORKSPACE: 'A créé l’espace',
        JOINED: 'A rejoint l’espace',
        SIGNED_IN: 'Connexion',
        PASSWORD_CHANGED: 'Mot de passe modifié',
        ROLE_CHANGED: 'Rôle modifié : {{from}} → {{to}}',
        SUSPENDED: 'Accès suspendu',
        REACTIVATED: 'Accès rétabli'
      }
    },
    permissions: {
      title: 'Permissions',
      description: 'Accordées par le rôle {{role}} · {{count}} sur {{total}}',
      compare: 'Comparer les rôles',
      excluded: 'Non inclus dans ce rôle'
    },
    notFound: {
      title: 'Ce membre n’existe plus',
      description: 'Il a peut-être été retiré de l’espace.',
      back: 'Retour aux membres'
    }
  },
  roleCards: {
    label: 'Rôles disponibles',
    members_one: 'membre',
    members_other: 'membres',
    permissions: '{{count}} sur {{total}} permissions',
    showMembers: 'Voir les membres : {{role}}'
  },
  matrix: {
    title: 'Rôles et permissions',
    description:
      'Ce que chaque rôle peut faire dans l’espace. Les rôles sont fixes et identiques pour toutes les équipes.',
    feature: 'Fonctionnalité',
    allowed: 'Autorisé',
    denied: 'Non autorisé'
  },
  permissions: {
    workspaceManage: 'Gérer l’espace de travail',
    billingManage: 'Gérer l’abonnement et la facturation',
    membersManage: 'Gérer les membres',
    channelsManage: 'Connecter les canaux',
    aiConfigure: 'Configurer l’IA',
    knowledgeManage: 'Gérer la base de connaissances',
    automationsManage: 'Créer des automatisations',
    conversationsReadAll: 'Voir toutes les conversations',
    conversationsReadTeam: 'Voir les conversations de son équipe',
    conversationsReadAssigned: 'Voir ses conversations attribuées',
    conversationsAssign: 'Affecter les conversations',
    conversationsReply: 'Répondre aux clients',
    copilotUse: 'Utiliser l’AI Copilot',
    analyticsRead: 'Consulter les statistiques',
    analyticsReadAgents: 'Consulter les performances des agents'
  }
};

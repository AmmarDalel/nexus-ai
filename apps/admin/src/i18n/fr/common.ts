/* -------------------------------------------------------------------------- */
/*                              Translations FR                               */
/* -------------------------------------------------------------------------- */

// Les messages d'erreur (errors.*) sont générés depuis le catalogue de @nexus/shared.

export const TRANSLATIONS_FR = {
  app: {
    loading: 'Chargement…',
    errorTitle: 'Une erreur est survenue',
    errorDescription:
      'La page n’a pas pu s’afficher. Rechargez pour réessayer.',
    reload: 'Recharger',
    notFoundTitle: 'Page introuvable',
    notFoundDescription: 'Cette page n’existe pas ou a été déplacée.',
    backHome: 'Retour à l’accueil'
  },
  common: {
    save: 'Enregistrer',
    saved: 'Modifications enregistrées',
    cancel: 'Annuler',
    delete: 'Supprimer',
    create: 'Créer',
    edit: 'Modifier',
    search: 'Rechercher…',
    all: 'Tous',
    actions: 'Actions',
    status: 'Statut',
    name: 'Nom',
    email: 'Email',
    password: 'Mot de passe',
    createdAt: 'Créé le',
    never: 'Jamais',
    none: 'Aucun',
    confirmDelete: 'Confirmer la suppression ?',
    previous: 'Précédent',
    next: 'Suivant',
    pageOf: 'Page {{page}} sur {{total}}',
    signOut: 'Se déconnecter',
    theme: 'Thème',
    light: 'Clair',
    dark: 'Sombre',
    language: 'Langue',
    required: 'Champ obligatoire',
    invalidEmail: 'Adresse email invalide',
    passwordRule:
      '8 caractères minimum, avec une majuscule, une minuscule et un chiffre',
    showPassword: 'Afficher le mot de passe',
    hidePassword: 'Masquer le mot de passe',
    copy: 'Copier',
    copied: 'Copié',
    enabled: 'Activé',
    disabled: 'Désactivé',
    retry: 'Réessayer'
  },
  nav: {
    platform: 'Plateforme',
    ai: 'Intelligence artificielle',
    security: 'Sécurité',
    overview: 'Vue d’ensemble',
    workspaces: 'Entreprises',
    aiProviders: 'Fournisseurs IA',
    aiUsage: 'Consommation IA',
    audit: 'Journal d’audit',
    collapse: 'Réduire le menu',
    expand: 'Déplier le menu',
    platformAdmin: 'Platform Admin'
  },
  auth: {
    signIn: {
      title: 'Console Nexus AI',
      description: 'Accès réservé à l’équipe Nexus AI.',
      submit: 'Continuer'
    },
    code: {
      title: 'Code de sécurité',
      description: 'Saisissez le code à 6 chiffres envoyé à {{email}}.',
      label: 'Code',
      submit: 'Se connecter',
      back: 'Changer de compte'
    }
  },
  overview: {
    title: 'Vue d’ensemble',
    description:
      'État de la plateforme : clients, revenus récurrents et usage de l’IA sur 30 jours.',
    workspaces: 'Entreprises',
    workspacesHint: '{{active}} actives · {{trial}} en essai',
    suspended: '{{count}} suspendue(s)',
    users: 'Utilisateurs',
    mrr: 'Revenu mensuel récurrent',
    aiConversations: 'Conversations traitées par l’IA',
    aiCost: 'Coût IA (30 j)'
  },
  workspaces: {
    title: 'Entreprises',
    description: 'Toutes les entreprises clientes de Nexus AI.',
    new: 'Nouvelle entreprise',
    slug: 'Identifiant',
    owner: 'Propriétaire',
    ownerEmail: 'Email du propriétaire',
    plan: 'Abonnement',
    members: 'Membres',
    trialDays: 'Jours d’essai',
    created: 'Entreprise créée : invitation envoyée au propriétaire',
    empty: 'Aucune entreprise',
    statuses: {
      TRIAL: 'Essai',
      ACTIVE: 'Active',
      PAST_DUE: 'Impayé',
      SUSPENDED: 'Suspendue',
      DEACTIVATED: 'Désactivée'
    }
  },
  workspace: {
    back: 'Toutes les entreprises',
    channels: 'Canaux',
    conversations: 'Conversations (30 j)',
    aiCost: 'Coût IA (30 j)',
    suspendReason: 'Motif de suspension',
    changePlan: 'Changer d’abonnement',
    suspend: 'Suspendre',
    reactivate: 'Réactiver',
    deactivate: 'Désactiver définitivement',
    deactivateHint: 'Tapez « {{slug}} » pour confirmer.',
    reason: 'Motif',
    notifyOwner: 'Prévenir le propriétaire par email',
    danger: 'Zone sensible',
    access: 'Accès exceptionnel',
    accessHint:
      'Accès temporaire en lecture, justifié par un ticket support, tracé et notifié au client.',
    ticket: 'Référence du ticket',
    justification: 'Justification',
    duration: 'Durée (minutes)',
    grant: 'Accorder l’accès',
    done: 'Action effectuée'
  },
  providers: {
    title: 'Fournisseurs IA',
    description:
      'Modèles par défaut, clés API et repli automatique en cas d’indisponibilité.',
    defaultModel: 'Modèle par défaut',
    fallback: 'Repli',
    apiKey: 'Nouvelle clé API',
    apiKeyHint:
      'Chiffrée au repos, jamais réaffichée. Laissez vide pour conserver la clé actuelle.',
    hasKey: 'Clé configurée',
    noKey: 'Aucune clé'
  },
  usage: {
    title: 'Consommation IA',
    description: 'Appels, jetons et coûts par jour, fournisseur et modèle.',
    day: 'Jour',
    model: 'Modèle',
    calls: 'Appels',
    tokens: 'Jetons (entrée / sortie)',
    cost: 'Coût',
    errors: 'Erreurs',
    empty: 'Aucun appel sur la période'
  },
  audit: {
    title: 'Journal d’audit',
    description:
      'Actions sensibles des administrateurs et des entreprises, horodatées et non modifiables.',
    action: 'Action',
    actor: 'Auteur',
    target: 'Cible',
    date: 'Date',
    filter: 'Filtrer par action (ex. tenant.)',
    empty: 'Aucune entrée'
  },
  errors: {
    errorTitle: 'Erreur',
    successTitle: 'Succès',
    unknown: 'Erreur inconnue',
    network: 'Connexion au serveur impossible. Vérifiez votre réseau.',
    nest: {
      notFound: 'Route introuvable',
      unauthorized: 'Non autorisé',
      accessDenied: 'Accès refusé : votre rôle ne permet pas cette action',
      validation: 'Certaines informations sont invalides',
      unexpectedError:
        'Une erreur inattendue est survenue. Réessayez dans un instant',
      tooManyRequests: 'Trop de tentatives, patientez un instant'
    },
    auth: {
      wrongCredentials: 'Email ou mot de passe incorrect',
      authRequired: 'Votre session a expiré, reconnectez-vous',
      invalidRefreshToken: 'Session expirée, reconnectez-vous',
      missingRefreshToken: 'Session expirée, reconnectez-vous',
      emailIsAlreadyUsed: 'Un compte existe déjà avec cette adresse',
      emailIsNotVerified:
        'Adresse non vérifiée : un nouveau code vient de vous être envoyé',
      invalidCode: 'Code incorrect ou expiré',
      invalidOrExpiredLink: 'Ce lien n’est plus valide, demandez-en un nouveau',
      accountSuspended: 'Votre accès à cet espace est suspendu',
      noActiveWorkspace: 'Aucun espace de travail actif pour ce compte',
      workspaceSuspended: 'Cet espace de travail est suspendu',
      platformAuthRequired: 'Session de la console requise',
      invitationInvalid: 'Cette invitation n’est plus valide',
      samePassword: 'Le nouveau mot de passe doit être différent de l’ancien'
    },
    member: {
      memberNotFound: 'Membre introuvable',
      cannotEditOwner: 'Le propriétaire ne peut pas être modifié',
      cannotEditSelf: 'Vous ne pouvez pas modifier votre propre accès',
      alreadyMember: 'Cette personne fait déjà partie de l’espace',
      invitationNotFound: 'Invitation introuvable'
    },
    workspace: {
      workspaceNotFound: 'Espace de travail introuvable',
      slugAlreadyUsed: 'Cet identifiant est déjà utilisé',
      invalidTransferTarget: 'Ce membre ne peut pas devenir propriétaire',
      slugConfirmationMismatch:
        'La confirmation ne correspond pas à l’identifiant de l’espace',
      invalidStatusTransition: 'Ce changement de statut n’est pas possible'
    },
    channel: {
      channelNotFound: 'Canal introuvable',
      unsupportedChannel: 'Canal non pris en charge',
      widgetNotFound: 'Widget inconnu',
      widgetDisabled: 'Ce widget est désactivé',
      invalidWebhookSignature: 'Signature du webhook invalide',
      oauthStateExpired: 'La connexion a expiré, recommencez',
      oauthDenied: 'Autorisation refusée par Meta',
      whatsappWindowClosed:
        'Fenêtre de 24 h dépassée : utilisez un template approuvé'
    },
    contact: {
      contactNotFound: 'Contact introuvable',
      cannotMergeSameContact: 'Choisissez deux contacts différents'
    },
    conversation: {
      conversationNotFound: 'Conversation introuvable',
      assigneeNotFound: 'Membre à affecter introuvable'
    },
    ai: {
      providerNotConfigured: 'Aucun fournisseur IA n’est configuré',
      providerNotFound: 'Fournisseur IA introuvable',
      providerUnavailable: 'Le fournisseur IA est momentanément indisponible'
    },
    knowledge: {
      documentNotFound: 'Document introuvable',
      documentFetchFailed: 'Impossible de récupérer cette page'
    },
    automation: {
      workflowNotFound: 'Automatisation introuvable'
    },
    notification: {
      notificationNotFound: 'Notification introuvable'
    },
    storage: {
      storageUnavailable: 'Le stockage est momentanément indisponible',
      storageObjectNotFound: 'Fichier introuvable'
    }
  }
};

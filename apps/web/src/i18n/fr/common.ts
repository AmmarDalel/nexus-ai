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
    overview: 'Pilotage',
    ai: 'Intelligence artificielle',
    settings: 'Paramètres',
    dashboard: 'Tableau de bord',
    inbox: 'Inbox',
    contacts: 'Contacts',
    analytics: 'Statistiques',
    assistant: 'Assistant IA',
    knowledge: 'Base de connaissances',
    automations: 'Automatisations',
    workspace: 'Entreprise',
    members: 'Équipe',
    channels: 'Canaux',
    collapse: 'Réduire le menu',
    expand: 'Déplier le menu',
    trial: 'Essai gratuit'
  },
  auth: {
    signIn: {
      title: 'Bon retour 👋',
      description: 'Connectez-vous à l’espace de votre entreprise.',
      submit: 'Se connecter',
      forgot: 'Mot de passe oublié ?',
      noAccount: 'Pas encore de compte ?',
      createAccount: 'Créer un espace'
    },
    signUp: {
      title: 'Créez votre espace',
      description: '14 jours d’essai gratuit, sans carte bancaire.',
      name: 'Votre nom',
      workspace: 'Nom de l’entreprise',
      submit: 'Créer mon espace',
      hasAccount: 'Déjà un compte ?'
    },
    verify: {
      title: 'Vérifiez votre email',
      description: 'Saisissez le code à 6 chiffres envoyé à {{email}}.',
      code: 'Code de vérification',
      submit: 'Vérifier',
      resend: 'Renvoyer le code',
      resent: 'Un nouveau code vous a été envoyé'
    },
    checkEmail: {
      title: 'Confirmez cette connexion',
      description:
        'Nous ne reconnaissons pas cet appareil. Un lien de connexion a été envoyé à {{email}} : ouvrez-le pour continuer.',
      hint: 'Le lien expire dans {{minutes}} minutes. Pensez à vérifier vos courriers indésirables.',
      back: 'Retour à la connexion'
    },
    confirm: {
      title: 'Connexion en cours…',
      failed: 'Lien invalide ou expiré',
      failedDescription: 'Demandez un nouveau lien en vous reconnectant.'
    },
    forgot: {
      title: 'Mot de passe oublié',
      description:
        'Indiquez votre email : nous vous enverrons un lien pour en choisir un nouveau.',
      submit: 'Envoyer le lien',
      sent: 'Si un compte existe pour cet email, un lien vient d’être envoyé.'
    },
    reset: {
      title: 'Nouveau mot de passe',
      description:
        'Choisissez un mot de passe que vous n’utilisez nulle part ailleurs.',
      signOutOthers: 'Déconnecter mes autres appareils',
      submit: 'Enregistrer le mot de passe',
      done: 'Mot de passe modifié. Vous pouvez vous connecter.'
    },
    invitation: {
      title: 'Rejoindre {{workspace}}',
      description:
        'Vous êtes invité en tant que {{role}} avec l’adresse {{email}}.',
      submit: 'Accepter l’invitation',
      invalid: 'Cette invitation n’est plus valide'
    }
  },
  dashboard: {
    greeting: 'Bonjour {{name}}',
    subtitle: 'Voici l’activité de {{workspace}} sur les 30 derniers jours.',
    recent: 'Conversations récentes',
    recentEmpty:
      'Aucune conversation pour l’instant. Connectez un canal pour commencer.',
    openInbox: 'Ouvrir l’Inbox',
    setup: 'Bien démarrer',
    setupDescription: 'Quatre étapes pour que l’IA réponde à vos clients.',
    steps: {
      channels: 'Connecter un canal',
      knowledge: 'Ajouter vos contenus à la base de connaissances',
      assistant: 'Régler le ton et l’autonomie de l’assistant',
      members: 'Inviter votre équipe'
    }
  },
  stats: {
    conversations: 'Conversations',
    open: '{{count}} ouvertes',
    aiResolution: 'Résolues par l’IA',
    aiResolutionHint: 'Sans intervention humaine',
    transfer: 'Transférées à l’équipe',
    firstResponse: 'Première réponse',
    firstResponseHint: 'Délai moyen',
    received: 'Messages reçus',
    sent: 'Messages envoyés',
    autoReplies: 'Réponses de l’IA',
    byChannel: 'Conversations par canal',
    noData: 'Pas encore de données sur cette période.'
  },
  analytics: {
    title: 'Statistiques',
    description:
      'Mesurez la charge, la rapidité de réponse et la part prise en charge par l’IA.',
    range: '{{days}} jours'
  },
  inbox: {
    title: 'Inbox',
    status: {
      OPEN: 'Ouvertes',
      PENDING: 'En attente',
      RESOLVED: 'Résolues',
      ALL: 'Toutes'
    },
    empty: 'Aucune conversation ici',
    emptyDescription:
      'Les nouveaux messages de vos canaux apparaîtront ici en temps réel.',
    select: 'Sélectionnez une conversation',
    selectDescription:
      'Choisissez une conversation dans la liste pour lire et répondre.',
    reply: 'Répondre',
    note: 'Note interne',
    replyPlaceholder: 'Écrivez votre réponse… (Ctrl + Entrée pour envoyer)',
    notePlaceholder: 'Note visible uniquement par l’équipe…',
    send: 'Envoyer',
    resolve: 'Résoudre',
    reopen: 'Rouvrir',
    details: 'Détails',
    assignee: 'Responsable',
    unassigned: 'Non affectée',
    assignToMe: 'M’affecter',
    priority: 'Priorité',
    aiMode: 'Mode IA',
    summary: 'Résumé',
    noSummary: 'Pas encore de résumé. Utilisez « Résumer » dans le Copilot.',
    ai: 'IA',
    confidence: 'confiance {{value}}',
    copilot: 'Copilot',
    copilotSuggestion: 'Suggestion du Copilot',
    useSuggestion: 'Utiliser',
    actions: {
      suggest: 'Suggérer une réponse',
      rephrase: 'Reformuler',
      fix: 'Corriger',
      formal: 'Ton professionnel',
      summarize: 'Résumer'
    },
    priorityLabels: {
      LOW: 'Basse',
      NORMAL: 'Normale',
      HIGH: 'Haute',
      URGENT: 'Urgente'
    },
    aiModes: {
      AUTO: 'Automatique',
      COPILOT: 'Copilot (l’humain valide)',
      OFF: 'Désactivée'
    }
  },
  contacts: {
    title: 'Contacts',
    description:
      'Vos clients, quel que soit le canal utilisé pour vous écrire.',
    channels: 'Canaux',
    tags: 'Étiquettes',
    conversations: 'Conversations',
    updated: 'Dernière activité',
    empty: 'Aucun contact',
    emptyDescription:
      'Les contacts sont créés automatiquement au premier message reçu.'
  },
  assistant: {
    title: 'Assistant IA',
    description:
      'Définissez comment l’IA répond à vos clients et quand elle passe la main.',
    identity: 'Identité',
    name: 'Nom de l’assistant',
    language: 'Langue des réponses',
    languageAuto: 'Langue du client',
    autonomy: 'Autonomie',
    autoReply: 'Répondre automatiquement',
    autoReplyHint:
      'Sinon, l’IA propose seulement des réponses à l’équipe (Copilot).',
    threshold: 'Seuil de confiance : {{value}}',
    thresholdHint: 'En dessous, l’IA propose au lieu de répondre.',
    model: 'Modèle',
    provider: 'Fournisseur',
    instructions: 'Consignes',
    systemPrompt: 'Consignes de ton et de contenu',
    systemPromptHint:
      'Ex. : tutoie les clients, ne promets jamais de délai de livraison.',
    handoff: 'Message de transfert',
    handoffHint: 'Envoyé au client quand l’IA passe la main à l’équipe.'
  },
  knowledge: {
    title: 'Base de connaissances',
    description:
      'L’IA répond uniquement à partir de ces contenus : FAQ, conditions, fiches produits…',
    add: 'Ajouter un contenu',
    fromUrl: 'Page web',
    fromText: 'Texte',
    docTitle: 'Titre',
    url: 'Adresse de la page',
    content: 'Contenu',
    added: 'Contenu ajouté : indexation en cours',
    chunks: '{{count}} passages',
    empty: 'Aucun contenu',
    emptyDescription:
      'Ajoutez votre FAQ ou vos pages d’aide pour que l’IA puisse répondre.',
    test: 'Tester une question',
    testDescription: 'Voyez les passages que l’IA retrouverait.',
    testPlaceholder: 'Ex. : Quels sont vos délais de livraison ?',
    noResult: 'Aucun passage pertinent.',
    status: {
      PENDING: 'En attente',
      PROCESSING: 'Indexation…',
      READY: 'Prêt',
      FAILED: 'Échec'
    }
  },
  automations: {
    title: 'Automatisations',
    description:
      'Affectez, priorisez et étiquetez automatiquement les conversations.',
    new: 'Nouvelle automatisation',
    when: 'Quand',
    if: 'Si',
    then: 'Alors',
    value: 'Valeur',
    created: 'Automatisation créée',
    empty: 'Aucune automatisation',
    emptyDescription:
      'Exemple : si le message contient « remboursement », priorité haute.',
    triggers: {
      conversation: {
        created: 'Nouvelle conversation',
        resolved: 'Conversation résolue'
      },
      message: {
        received: 'Message reçu'
      }
    },
    fields: {
      channel: 'Le canal est',
      text_contains: 'Le message contient',
      contact_tag: 'Le contact a l’étiquette',
      is_new_conversation: 'Nouvelle conversation (true/false)'
    },
    actionTypes: {
      assign: 'Affecter au membre (id)',
      set_priority: 'Définir la priorité',
      set_status: 'Définir le statut',
      set_ai_mode: 'Définir le mode IA',
      add_contact_tag: 'Ajouter une étiquette au contact'
    }
  },
  settings: {
    workspace: {
      title: 'Entreprise',
      description:
        'Informations affichées à votre équipe et utilisées par l’assistant.',
      name: 'Nom de l’entreprise',
      sector: 'Secteur',
      website: 'Site web',
      supportEmail: 'Email du support',
      timezone: 'Fuseau horaire',
      plan: 'Abonnement'
    },
    members: {
      title: 'Équipe',
      description:
        'Invitez vos collègues et choisissez ce que chacun peut faire.',
      invite: 'Inviter',
      emails: 'Emails (séparés par une virgule)',
      role: 'Rôle',
      lastActive: 'Dernière activité',
      invited: '{{count}} invitation(s) envoyée(s)',
      pending: 'Invitations en attente',
      expires: 'Expire le {{date}}',
      revoke: 'Révoquer',
      remove: 'Retirer de l’équipe',
      you: 'vous',
      statuses: {
        ACTIVE: 'Actif',
        INVITED: 'Invité',
        SUSPENDED: 'Suspendu'
      }
    },
    channels: {
      title: 'Canaux',
      description:
        'Connectez les messageries de votre entreprise : les messages arrivent dans l’Inbox.',
      connect: 'Connecter',
      connected: 'Canaux connectés',
      add: 'Ajouter un canal',
      disconnect: 'Déconnecter',
      publicKey: 'Clé publique du widget',
      empty: 'Aucun canal connecté',
      metaDone: 'Canal connecté',
      metaPending: 'Connexion à Meta en cours…',
      hints: {
        WHATSAPP: 'WhatsApp Business via Meta',
        INSTAGRAM: 'Messages privés de votre compte professionnel',
        MESSENGER: 'Messages de votre page Facebook',
        WEB_CHAT: 'Widget de chat sur votre site'
      },
      statuses: {
        CONNECTED: 'Connecté',
        PENDING_REVIEW: 'En validation',
        ERROR: 'Erreur',
        DISCONNECTED: 'Déconnecté'
      }
    }
  },
  notifications: {
    title: 'Notifications',
    empty: 'Vous êtes à jour',
    markAll: 'Tout marquer comme lu'
  },
  roles: {
    OWNER: 'Propriétaire',
    ADMIN: 'Administrateur',
    SUPERVISOR: 'Superviseur',
    AGENT: 'Agent'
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

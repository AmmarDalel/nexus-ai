/* -------------------------------------------------------------------------- */
/*                        Translations FR · Workspace                         */
/* -------------------------------------------------------------------------- */

export const WORKSPACE_FR = {
  status: {
    TRIAL: 'Essai',
    TRIAL_ENDED: 'Essai terminé',
    ACTIVE: 'Actif',
    SUSPENDED: 'Suspendu',
    DEACTIVATED: 'Désactivé'
  },
  loadError: {
    title: 'Impossible de charger l’espace',
    description: 'Les réglages de l’espace n’ont pas pu être récupérés.'
  },
  identity: {
    title: 'Identité de l’entreprise',
    description:
      'Visible par votre équipe, dans le widget et dans les emails envoyés aux clients.',
    dirty: 'Modifications non enregistrées',
    clean: 'Aucune modification',
    empty: 'Non renseigné'
  },
  fields: {
    name: 'Nom de l’entreprise',
    sector: 'Secteur',
    teamSize: 'Taille',
    timezone: 'Fuseau horaire',
    defaultLocale: 'Langue par défaut',
    website: 'Site web',
    supportEmail: 'Email du support',
    supportEmailPlaceholder: 'support@entreprise.fr'
  },
  logo: {
    title: 'Logo',
    hint: 'PNG, JPEG ou WebP carré, {{size}} px minimum, {{max}} Mo maximum',
    add: 'Ajouter',
    change: 'Changer',
    remove: 'Supprimer',
    updated: 'Logo mis à jour',
    removed: 'Logo supprimé'
  },
  validation: {
    required: 'Champ obligatoire',
    invalid: 'Valeur invalide',
    tooLong: 'Valeur trop longue'
  },
  subscription: {
    title: 'Abonnement',
    manage: 'Voir le plan et la facturation',
    headline: {
      TRIAL: 'Essai gratuit',
      TRIAL_ENDED: 'Essai terminé',
      ACTIVE: 'Abonnement actif',
      SUSPENDED: 'Abonnement suspendu',
      DEACTIVATED: 'Espace désactivé'
    },
    detail: {
      TRIAL: 'Votre période d’essai est en cours',
      TRIAL_ENDED: 'Votre période d’essai est terminée',
      ACTIVE: 'Toutes les fonctionnalités de votre espace sont disponibles',
      SUSPENDED: 'L’accès à l’espace est suspendu',
      DEACTIVATED: 'L’espace n’est plus accessible'
    },
    trialEnds: 'Se termine le {{date}}',
    trialEnded: 'Terminé le {{date}}',
    lastDay: 'Dernier jour d’essai',
    daysLeft_one: '{{count}} jour restant',
    daysLeft_other: '{{count}} jours restants'
  },
  team: {
    title: 'Équipe',
    manage: 'Gérer les membres',
    unavailable: 'Les chiffres de l’équipe ne sont pas disponibles.',
    active_one: 'Membre actif',
    active_other: 'Membres actifs',
    invited_one: 'Invitation en attente',
    invited_other: 'Invitations en attente',
    suspended_one: 'Compte suspendu',
    suspended_other: 'Comptes suspendus'
  },
  plan: {
    eyebrow: 'Votre abonnement',
    team: 'Votre équipe',
    teamHint: 'Aujourd’hui',
    meters: {
      ACTIVE: 'Membres actifs',
      INVITED: 'Invitations en attente',
      SUSPENDED: 'Comptes suspendus'
    },
    details: 'Détails de l’abonnement',
    detailsHint: 'Informations de votre espace Nexus AI.',
    rows: {
      status: 'Statut',
      createdAt: 'Espace créé le',
      trialEndsAt: 'Fin de l’essai'
    },
    billingSoon:
      'Le choix du plan, les moyens de paiement et les factures apparaîtront ici dès l’ouverture de la facturation.'
  }
};

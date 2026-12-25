/* -------------------------------------------------------------------------- */
/*                              Translations FR                               */
/* -------------------------------------------------------------------------- */

import type { ERRORS } from '@nexus/shared';
import { AUTH_FR } from './auth';
import { SEARCH_FR } from './search';
import { TEAM_FR } from './team';
import { WORKSPACE_FR } from './workspace';

/** errors.<domain>.<case>: every code of the @nexus/shared catalog must be translated. */
type ErrorTranslations = {
  [D in keyof typeof ERRORS]: { [K in keyof (typeof ERRORS)[D]]: string };
};

const ERRORS_FR = {
  nest: {
    notFound: 'Route introuvable',
    unauthorized: 'Connectez-vous pour continuer',
    accessDenied: 'Vous n’avez pas l’autorisation d’effectuer cette action',
    validation: 'Certaines informations sont invalides',
    unexpectedError:
      'Une erreur inattendue est survenue. Réessayez dans un instant',
    tooManyRequests: 'Trop de tentatives, patientez un instant',
    conflict: 'Cette action entre en conflit avec des données existantes',
    resourceNotFound: 'Élément introuvable'
  },
  auth: {
    invalidCredentials: 'Email ou mot de passe incorrect',
    sessionExpired: 'Votre session a expiré. Connectez-vous à nouveau',
    emailNotVerified: 'Votre adresse email n’est pas encore confirmée',
    accountSuspended: 'Votre accès à cet espace est suspendu',
    workspaceSuspended: 'Cet espace est suspendu',
    invalidOrExpiredLink: 'Ce lien est invalide ou a expiré',
    invalidOrExpiredCode: 'Ce code est invalide ou a expiré',
    tooManyAttempts:
      'Trop de tentatives échouées. Réessayez dans quelques minutes',
    wrongCurrentPassword: 'Le mot de passe actuel est incorrect',
    samePassword: 'Le nouveau mot de passe doit être différent de l’actuel',
    weakPassword: 'Le mot de passe ne respecte pas les règles de sécurité',
    invalidOrigin: 'Requête refusée pour des raisons de sécurité'
  },
  member: {
    memberNotFound: 'Membre introuvable',
    roleNotManageable: 'Vous ne pouvez pas gérer un membre de ce rôle',
    cannotManageSelf: 'Vous ne pouvez pas modifier votre propre accès',
    emailAlreadyMember: 'Cette personne fait déjà partie de l’espace',
    invitationNotFound: 'Invitation introuvable',
    emailAlreadyRegistered:
      'Cette adresse est déjà utilisée par un compte Nexus AI',
    invitationLimitReached:
      'Limite quotidienne d’invitations atteinte. Réessayez demain'
  },
  workspace: {
    workspaceNotFound: 'Espace introuvable',
    logoRequired: 'Choisissez une image pour le logo',
    logoUnsupported: 'Le logo doit être une image PNG, JPEG ou WebP',
    logoTooLarge: 'Le logo ne doit pas dépasser 2 Mo',
    logoTooSmall: 'Le logo doit mesurer au moins 128 × 128 pixels'
  },
  storage: {
    storageUnavailable: 'Le stockage est momentanément indisponible',
    storageObjectNotFound: 'Fichier introuvable'
  }
} satisfies ErrorTranslations;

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
    createdAt: 'Créé le',
    never: 'Jamais',
    none: 'Aucun',
    confirmDelete: 'Confirmer la suppression ?',
    previous: 'Précédent',
    next: 'Suivant',
    pageOf: 'Page {{page}} sur {{total}}',
    theme: 'Thème',
    light: 'Clair',
    dark: 'Sombre',
    language: 'Langue',
    required: 'Champ obligatoire',
    invalidEmail: 'Adresse email invalide',
    copy: 'Copier',
    copied: 'Copié',
    enabled: 'Activé',
    disabled: 'Désactivé',
    retry: 'Réessayer',
    close: 'Fermer'
  },
  nav: {
    main: 'Général',
    home: 'Accueil',
    workspace: 'Espace',
    team: 'Équipe et accès',
    label: 'Navigation principale',
    collapse: 'Réduire le menu',
    expand: 'Déplier le menu',
    account: 'Mon compte',
    accountMenu: 'Menu du compte, {{name}}',
    signOut: 'Se déconnecter'
  },
  signOutDialog: {
    title: 'Voulez-vous vraiment vous déconnecter ?',
    description:
      'Vous allez quitter l’espace <b>{{workspace}}</b>. Vos données restent enregistrées : vous les retrouverez à la prochaine connexion.',
    cancel: 'Non, rester connecté',
    confirm: 'Oui, me déconnecter',
    pending: 'Déconnexion…'
  },
  home: {
    title: 'Accueil',
    description: 'Votre espace Nexus AI.',
    emptyTitle: 'Le socle est en place',
    emptyDescription:
      'Les modules (Inbox, contacts, assistant IA…) viendront s’ajouter ici, chacun dans features/<domaine>.'
  },
  auth: AUTH_FR,
  search: SEARCH_FR,
  team: TEAM_FR,
  workspace: WORKSPACE_FR,
  errors: {
    errorTitle: 'Erreur',
    successTitle: 'Succès',
    unknown: 'Erreur inconnue',
    network: 'Connexion au serveur impossible. Vérifiez votre réseau.',
    ...ERRORS_FR
  }
};

/** French is the reference: other languages must provide exactly the same keys. */
export type Translations = typeof TRANSLATIONS_FR;

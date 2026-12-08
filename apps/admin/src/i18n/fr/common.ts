/* -------------------------------------------------------------------------- */
/*                              Translations FR                               */
/* -------------------------------------------------------------------------- */

// Error messages (errors.*) map the codes of the @nexus/shared catalog.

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
    retry: 'Réessayer'
  },
  nav: {
    main: 'Plateforme',
    home: 'Accueil',
    collapse: 'Réduire le menu',
    expand: 'Déplier le menu',
    platformAdmin: 'Platform Admin'
  },
  home: {
    title: 'Accueil',
    description: 'Console d’administration Nexus AI.',
    emptyTitle: 'Le socle est en place',
    emptyDescription:
      'Les modules de la console (entreprises, fournisseurs IA, audit…) viendront s’ajouter ici.'
  },
  errors: {
    errorTitle: 'Erreur',
    successTitle: 'Succès',
    unknown: 'Erreur inconnue',
    network: 'Connexion au serveur impossible. Vérifiez votre réseau.',
    nest: {
      notFound: 'Route introuvable',
      validation: 'Certaines informations sont invalides',
      unexpectedError:
        'Une erreur inattendue est survenue. Réessayez dans un instant',
      tooManyRequests: 'Trop de tentatives, patientez un instant'
    },
    storage: {
      storageUnavailable: 'Le stockage est momentanément indisponible',
      storageObjectNotFound: 'Fichier introuvable'
    }
  }
};

/** French is the reference: other languages must provide exactly the same keys. */
export type Translations = typeof TRANSLATIONS_FR;

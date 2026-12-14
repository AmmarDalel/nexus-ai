/* -------------------------------------------------------------------------- */
/*                           Translations FR · Auth                           */
/* -------------------------------------------------------------------------- */

import { ROLE_LABELS, SECTOR_LABELS } from '@nexus/shared';

export const AUTH_FR = {
  layout: {
    home: 'Nexus AI, retour à la connexion',
    privacy: 'Confidentialité',
    terms: 'Conditions',
    help: 'Aide',
    legalNav: 'Liens légaux',
    backToSignIn: 'Retour à la connexion'
  },
  fields: {
    email: 'Email professionnel',
    emailPlaceholder: 'nom@entreprise.com',
    password: 'Mot de passe',
    passwordPlaceholder: 'Votre mot de passe',
    newPasswordPlaceholder: '8 caractères minimum',
    newPassword: 'Nouveau mot de passe',
    confirmPassword: 'Confirmer le mot de passe',
    name: 'Nom complet',
    namePlaceholder: 'Inès Moreau',
    companyName: 'Nom de l’entreprise',
    companyPlaceholder: 'Académie Lumen',
    teamSize: 'Taille de l’équipe',
    sector: 'Secteur',
    showPassword: 'Afficher le mot de passe',
    hidePassword: 'Masquer le mot de passe',
    lockedEmail: 'Adresse fixée par l’invitation'
  },
  validation: {
    emailRequired: 'Saisissez votre adresse email.',
    emailInvalid:
      'Saisissez une adresse email valide, par exemple nom@entreprise.com.',
    passwordRequired: 'Saisissez votre mot de passe.',
    passwordTooLong: 'Le mot de passe ne doit pas dépasser 128 caractères.',
    passwordWeak: 'Le mot de passe ne respecte pas encore toutes les règles.',
    passwordMismatch: 'Les deux saisies ne sont pas identiques.',
    nameRequired: 'Indiquez votre nom complet.',
    nameLength: 'Le nom doit contenir entre 2 et 100 caractères.',
    companyRequired: 'Indiquez le nom de votre entreprise.',
    companyLength: 'Le nom doit contenir entre 2 et 80 caractères.',
    unsafeName:
      'Le nom ne peut contenir ni lien, ni adresse email, ni caractères < >.',
    choiceRequired: 'Choisissez une option.'
  },
  password: {
    strengthLabel: 'Robustesse du mot de passe',
    strength: {
      1: 'Faible',
      2: 'Moyen',
      3: 'Bon',
      4: 'Solide'
    },
    rulesLabel: 'Règles du mot de passe',
    ruleMet: '(respectée)',
    ruleUnmet: '(non respectée)',
    rules: {
      length: '8 caractères minimum',
      uppercase: 'Une lettre majuscule',
      digit: 'Un chiffre',
      symbol: 'Un caractère spécial',
      match: 'Les deux saisies sont identiques'
    }
  },
  teamSizes: {
    SIZE_1_10: '1 à 10',
    SIZE_11_50: '11 à 50',
    SIZE_51_200: '51 à 200',
    SIZE_201_PLUS: '200 et plus'
  },
  sectors: SECTOR_LABELS.fr,
  roles: ROLE_LABELS.fr,
  mail: {
    openGmail: 'Ouvrir Gmail',
    openOutlook: 'Ouvrir Outlook',
    resend: 'renvoyer le lien',
    resendIn: 'renvoyer dans {{seconds}} s',
    resent: 'Un nouveau lien vient d’être envoyé.',
    nothingReceived: 'Rien reçu ?',
    checkSpam: 'Pensez à vérifier vos spams.',
    sentTo: 'Envoyé à',
    validUntil: 'Valable jusqu’à',
    validForMinutes: '{{minutes}} minutes',
    validForHours: '{{hours}} heures',
    securityNote:
      'Pour votre sécurité, ce lien est valable pour une durée limitée et ne fonctionne qu’une seule fois.'
  },
  signIn: {
    seo: 'Connexion',
    title: 'Bon retour parmi nous',
    subtitle: 'Connectez-vous à votre espace Nexus AI.',
    forgot: 'Mot de passe oublié ?',
    submit: 'Se connecter',
    noAccount: 'Pas encore de compte ?',
    createWorkspace: 'Créer un espace',
    sessionExpired: 'Votre session a expiré. Connectez-vous à nouveau.',
    notVerified:
      'Votre adresse email n’est pas encore confirmée. Ouvrez le lien reçu par email pour activer votre espace.',
    resendVerification: 'Renvoyer l’email de confirmation',
    verificationResent:
      'Si une inscription est en attente pour cette adresse, un nouveau lien vient d’être envoyé.'
  },
  signUp: {
    seo: 'Créer un espace',
    title: 'Créez votre espace',
    subtitle: 'Essai gratuit de {{days}} jours, sans carte bancaire.',
    next: 'Continuer',
    legal:
      'En créant un espace, vous acceptez les <terms>Conditions d’utilisation</terms> et la <privacy>Politique de confidentialité</privacy> de Nexus AI.',
    hasAccount: 'Déjà un compte ?',
    signIn: 'Se connecter',
    company: {
      eyebrow: 'Dernière étape',
      title: 'Présentez votre entreprise',
      subtitle:
        'Elle devient votre espace de travail, isolé de ceux des autres clients.',
      submit: 'Créer mon espace',
      back: 'Modifier mes informations'
    },
    checkEmail: {
      seo: 'Confirmez votre email',
      title: 'Confirmez votre adresse email',
      subtitle:
        'Ouvrez le lien que nous venons d’envoyer pour activer votre espace. Il est valable {{hours}} heures.',
      otherAddress: 'Utiliser une autre adresse'
    }
  },
  verifyEmail: {
    seo: 'Activation de votre espace',
    pending: 'Activation de votre espace…',
    pendingHint: 'Nous vérifions votre lien, cela ne prend qu’un instant.',
    successTitle: 'Votre espace est prêt',
    successSubtitle: 'Bienvenue {{name}}, votre adresse email est confirmée.',
    redirecting: 'Redirection vers votre espace dans {{seconds}} s',
    goToWorkspace: 'Accéder à mon espace',
    expiredTitle: 'Ce lien a expiré',
    expiredSubtitle:
      'Pour votre sécurité, un lien de confirmation expire au bout de {{hours}} heures et ne fonctionne qu’une seule fois.',
    expiredAction: 'Recevoir un nouveau lien',
    resendTitle: 'Recevoir un nouveau lien',
    resendSubtitle:
      'Saisissez l’adresse utilisée lors de l’inscription : nous vous enverrons un nouveau lien de confirmation.',
    resendSubmit: 'Envoyer le lien',
    resendDone:
      'Si une inscription est en attente pour cette adresse, un nouveau lien vient d’être envoyé.'
  },
  forgotPassword: {
    seo: 'Mot de passe oublié',
    title: 'Mot de passe oublié ?',
    subtitle:
      'Saisissez l’email de votre compte. Nous vous enverrons un lien pour en choisir un nouveau, valable {{minutes}} minutes.',
    submit: 'Envoyer le lien',
    sentTitle: 'Consultez votre boîte mail',
    sentSubtitle:
      'Si un compte existe pour cette adresse, vous recevrez un lien pour choisir un nouveau mot de passe.'
  },
  resetPassword: {
    seo: 'Nouveau mot de passe',
    title: 'Choisissez un nouveau mot de passe',
    submit: 'Enregistrer le mot de passe',
    doneTitle: 'Mot de passe mis à jour',
    doneSubtitle:
      'Tous vos appareils ont été déconnectés. Un email de confirmation a été envoyé à <b>{{email}}</b>.',
    doneNotYou: 'Ce n’était pas vous ?',
    doneSecure: 'Sécurisez votre compte',
    expiredTitle: 'Ce lien a expiré',
    expiredSubtitle:
      'Pour votre sécurité, un lien de réinitialisation expire au bout de {{minutes}} minutes et ne fonctionne qu’une seule fois.',
    expiredAction: 'Recevoir un nouveau lien'
  },
  invitation: {
    seo: 'Invitation',
    loading: 'Chargement de l’invitation…',
    invitedBy: '<b>{{name}}</b> vous invite en tant que {{role}}',
    invitedAs: 'Vous êtes invité·e en tant que {{role}}',
    title: 'Rejoignez votre équipe',
    subtitle:
      'Créez votre accès pour répondre aux clients sur tous les canaux, avec Nova à vos côtés.',
    submit: 'Rejoindre {{workspace}}',
    legal:
      'En rejoignant cet espace, vous acceptez les <terms>Conditions d’utilisation</terms> et la <privacy>Politique de confidentialité</privacy> de Nexus AI.',
    notYou: 'Ce n’est pas votre adresse ?',
    expiredTitle: 'Cette invitation n’est plus valable',
    expiredSubtitle:
      'Elle a expiré, a déjà été utilisée ou a été annulée. Demandez à un administrateur de votre équipe de vous envoyer une nouvelle invitation.',
    registeredTitle: 'Vous avez déjà un compte',
    registeredSubtitle:
      'Cette adresse est déjà associée à un compte Nexus AI. Connectez-vous avec celui-ci, ou demandez une invitation sur une autre adresse.'
  },
  welcome: 'Bienvenue dans {{workspace}} !',
  signedOut: 'Vous êtes déconnecté.'
};

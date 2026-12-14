/* -------------------------------------------------------------------------- */
/*                           Email catalog · French                           */
/* -------------------------------------------------------------------------- */

// Source language: its shape is the contract every other catalog must match.
//
// Syntax of a message:
// - ICU MessageFormat: {name} inserts a value, {count, plural, one {…} other {…}} adapts to a
//   number. Each language writes its own plural forms.
// - **bold** and [link label]({urlValue}) for emphasis and links.
// - \n for a line break.
// - Typographic apostrophe ’ only: in ICU, a straight ' starts an escape sequence.
// Values are always inserted last and escaped: a name or a workspace can never add markup.

export const fr = {
  common: {
    signature: { greeting: 'À bientôt,', team: 'L’équipe Nexus AI' },
    reason: {
      account: 'Vous recevez cet email car un compte Nexus AI est associé à cette adresse.',
      signUp:
        'Vous recevez cet email car cette adresse a été utilisée pour créer un espace Nexus AI.',
      invitation: 'Vous recevez cet email car un membre d’un espace Nexus AI vous a invité·e.',
      platform: 'Vous recevez cet email car vous êtes membre de l’équipe Nexus AI.',
    },
    details: { date: 'Date', device: 'Appareil', ip: 'Adresse IP' },
    footer: { help: 'Centre d’aide', privacy: 'Confidentialité', security: 'Sécurité' },
    fallbackLink: 'Le bouton ne fonctionne pas ? Copiez ce lien dans votre navigateur :',
  },

  verifyEmail: {
    subject: 'Confirmez votre adresse email',
    preheader:
      'Un clic pour activer votre espace {workspace}. Le lien est valable {hours, plural, one {# heure} other {# heures}}.',
    title: 'Vérifiez votre adresse email',
    intro:
      'Bonjour {name},\nBienvenue sur Nexus AI ! Confirmez votre adresse pour activer l’espace **{workspace}**.',
    cta: 'Confirmer mon adresse',
    validity:
      'Ce lien expire dans **{hours, plural, one {# heure} other {# heures}}** et ne fonctionne qu’une seule fois. Ne le transférez à personne.',
    ignore:
      'Vous n’avez pas créé de compte ? Ignorez simplement cet email : aucun espace ne sera créé.',
  },

  accountExists: {
    subject: 'Vous avez déjà un compte Nexus AI',
    preheader: 'Cette adresse est déjà associée à un compte : connectez-vous simplement.',
    badge: 'Sécurité du compte',
    title: 'Vous avez déjà un compte',
    intro:
      'Bonjour {name},\nQuelqu’un, peut-être vous, a essayé de créer un espace Nexus AI avec cette adresse. Votre compte existe déjà : connectez-vous simplement.',
    cta: 'Me connecter',
    forgot: 'Mot de passe oublié ? [Choisissez-en un nouveau]({resetUrl}).',
    notYou:
      'Ce n’était pas vous ? Aucune action n’est nécessaire : aucun compte n’a été créé et votre mot de passe reste inchangé.',
  },

  resetPassword: {
    subject: 'Réinitialisez votre mot de passe',
    preheader:
      'Vous avez demandé à changer de mot de passe. Le lien est valable {minutes, plural, one {# minute} other {# minutes}}.',
    title: 'Choisissez un nouveau mot de passe',
    intro:
      'Bonjour {name},\nNous avons reçu une demande de réinitialisation du mot de passe de votre compte Nexus AI. Cliquez ci-dessous pour en choisir un nouveau.',
    cta: 'Réinitialiser mon mot de passe',
    validity:
      'Ce lien expire dans **{minutes, plural, one {# minute} other {# minutes}}** et ne fonctionne qu’une seule fois. Si vous n’êtes pas à l’origine de cette demande, ignorez cet email : votre mot de passe actuel reste inchangé.',
  },

  passwordChanged: {
    subject: 'Votre mot de passe a été modifié',
    preheader: 'Le mot de passe de votre compte vient d’être changé.',
    badge: 'Alerte de sécurité',
    title: 'Votre mot de passe a été modifié',
    intro:
      'Bonjour {name},\nLe mot de passe de votre compte Nexus AI vient d’être changé. Par sécurité, vos autres sessions ont été déconnectées.',
    signedOut: 'Sessions déconnectées',
    expected: 'Si vous êtes à l’origine de ce changement, aucune action n’est nécessaire.',
    notYou:
      '**Ce n’était pas vous ?** Choisissez immédiatement un nouveau mot de passe : toutes les sessions ouvertes seront fermées.',
    cta: 'Sécuriser mon compte',
  },

  invitation: {
    subject: '{inviter} vous invite à rejoindre {workspace}',
    preheader: 'Rejoignez l’équipe {workspace} sur Nexus AI en tant que {role}.',
    title: 'Vous êtes invité·e à rejoindre {workspace}',
    members: '{count, plural, one {# membre} other {# membres}} · {sector}',
    intro:
      '**{inviter}** vous invite à rejoindre son équipe sur Nexus AI avec le rôle **{role}**.',
    cta: 'Accepter l’invitation',
    reserved: 'Cette invitation est réservée à **{email}** et expire le **{date}**.',
    ignore: 'Vous ne connaissez pas cet espace ? Ignorez simplement cet email.',
  },

  // The code never appears in the subject or the preview: they show on lock screens and in
  // notifications, where anyone near the device could read it.
  platformSignInCode: {
    subject: 'Votre code de connexion à la console Nexus AI',
    preheader:
      'Saisissez ce code pour terminer votre connexion. Il expire dans {minutes, plural, one {# minute} other {# minutes}}.',
    badge: 'Console interne',
    title: 'Votre code de connexion',
    intro:
      'Bonjour {name},\nSaisissez ce code pour terminer votre connexion à la console Nexus AI.',
    validity:
      'Ce code expire dans **{minutes, plural, one {# minute} other {# minutes}}**. Ne le partagez avec personne : l’équipe Nexus AI ne vous le demandera jamais.',
    notYou:
      '**Ce n’était pas vous ?** Quelqu’un connaît votre mot de passe : changez-le immédiatement et prévenez l’équipe sécurité.',
  },
};

/** Shape of every catalog: the same keys as French, each holding a message. */
export type MailCatalog = typeof fr;

import { ROLE_LABELS, type Sector, SECTOR_LABELS, type WorkspaceRole } from '@nexus/shared';
import { type MailLocale, translatorFor } from '../i18n';
import {
  button,
  formatDate,
  type MailContext,
  note,
  paragraph,
  type RenderedMail,
  renderMail,
  workspaceCard,
} from './kit';

export interface InvitationData {
  locale: MailLocale;
  inviterName: string;
  workspaceName: string;
  /** Members of the workspace today and its sector, shown on its card. */
  memberCount: number;
  sector: Sector;
  role: WorkspaceRole;
  /** The only address that can accept the invitation. */
  inviteeEmail: string;
  /** ISO date. */
  expiresAt: string;
  url: string;
}

export function invitationTemplate(d: InvitationData, context: MailContext): RenderedMail {
  const { t, text } = translatorFor(d.locale);
  const values = {
    inviter: d.inviterName,
    workspace: d.workspaceName,
    role: ROLE_LABELS[d.locale][d.role],
    email: d.inviteeEmail,
    date: formatDate(d.expiresAt, d.locale),
  };
  return renderMail(context, {
    locale: d.locale,
    subject: text('invitation.subject', values),
    preheader: text('invitation.preheader', values),
    title: text('invitation.title', values),
    body: [
      workspaceCard(
        d.workspaceName,
        text('invitation.members', {
          count: d.memberCount,
          sector: SECTOR_LABELS[d.locale][d.sector],
        }),
      ),
      paragraph(t('invitation.intro', values)),
      button(text('invitation.cta'), d.url),
      note(t('invitation.reserved', values)),
      note(t('invitation.ignore')),
    ],
    fallbackUrl: d.url,
    reason: text('common.reason.invitation'),
  });
}

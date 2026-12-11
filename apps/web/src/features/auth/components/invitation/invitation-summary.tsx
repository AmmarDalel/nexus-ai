/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Trans, useTranslation } from 'react-i18next';
import type { InvitationPreview } from '@nexus/shared';
import { initials } from '@shared/components/ui';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

/** Who invites you, where, and with which role. */
export function InvitationSummary({ preview }: { preview: InvitationPreview }) {
  const { t } = useTranslation();
  const role = t(`auth.roles.${preview.role}`);

  return (
    <div className="flex items-center gap-3 rounded-2xl border bg-muted/60 px-3.5 py-3">
      <span
        aria-hidden
        className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-primary text-sm font-bold text-primary-foreground"
      >
        {initials(preview.workspaceName)}
      </span>
      <div className="grid min-w-0 gap-px text-[13px] leading-snug text-muted-foreground">
        <b className="truncate text-sm font-semibold text-foreground">
          {preview.workspaceName}
        </b>
        <span>
          {preview.inviterName ? (
            <Trans
              i18nKey="auth.invitation.invitedBy"
              values={{ name: preview.inviterName, role }}
              components={{
                b: <b className="font-semibold text-foreground" />
              }}
            />
          ) : (
            t('auth.invitation.invitedAs', { role })
          )}
        </span>
      </div>
    </div>
  );
}

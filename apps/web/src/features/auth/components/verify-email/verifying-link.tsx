/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useTranslation } from 'react-i18next';
import { AuthScreen } from '../ui/auth-screen';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

/** Waiting state while a link is checked by the API. */
export function VerifyingLink({
  title,
  hint
}: {
  title: string;
  hint?: string;
}) {
  const { t } = useTranslation();
  return (
    <AuthScreen>
      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border bg-muted/60 px-4 py-3.5"
      >
        <span
          aria-hidden
          className="mt-[3px] size-4 shrink-0 animate-spin rounded-full border-2 border-primary/25 border-t-primary"
        />
        <div className="grid gap-0.5 text-sm">
          <b className="font-semibold">{title}</b>
          <span className="text-muted-foreground">
            {hint ?? t('app.loading')}
          </span>
        </div>
      </div>
    </AuthScreen>
  );
}

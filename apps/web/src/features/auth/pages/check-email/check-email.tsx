/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Link, useSearch } from '@tanstack/react-router';
import { MailCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@shared/components/ui';
import { AuthLayout } from '@shared/components/layouts';
import { Head } from '@shared/components/seo';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

export function CheckEmail() {
  const { t } = useTranslation();
  const { email, minutes } = useSearch({ from: '/_public/auth/check-email/' });
  return (
    <AuthLayout
      title={t('auth.checkEmail.title')}
      description={t('auth.checkEmail.description', { email })}
    >
      <Head title={t('auth.checkEmail.title')} />
      <div className="flex flex-col items-center gap-5 rounded-2xl border bg-card p-6 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-accent text-accent-foreground">
          <MailCheck className="size-7" />
        </span>
        <p className="text-sm text-muted-foreground">
          {t('auth.checkEmail.hint', { minutes: minutes ?? 15 })}
        </p>
        <Button asChild variant="outline" className="w-full">
          <Link to="/auth">{t('auth.checkEmail.back')}</Link>
        </Button>
      </div>
    </AuthLayout>
  );
}

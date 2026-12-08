/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useEffect, useRef } from 'react';
import { Link, useSearch } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Button, Spinner } from '@shared/components/ui';
import { AuthLayout } from '@shared/components/layouts';
import { getApiErrorMessage } from '@shared/helpers/error-message.helper';
import { authApi } from '../../api/auth.api';
import { useCompleteSignIn } from '../../hooks/use-complete-sign-in';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

/** Ouverte depuis le lien reçu par email : confirme la connexion et approuve l'appareil. */
export function ConfirmSignIn() {
  const { t } = useTranslation();
  const { token } = useSearch({ from: '/_public/auth/confirm/' });
  const complete = useCompleteSignIn();
  const started = useRef(false);
  const mutation = useMutation({
    mutationFn: authApi.confirmSignIn,
    onSuccess: (res) => complete(res)
  });

  useEffect(() => {
    // Lien à usage unique : une seule tentative, même en StrictMode.
    if (started.current) return;
    started.current = true;
    mutation.mutate({ token });
  }, [mutation, token]);

  if (mutation.isError) {
    return (
      <AuthLayout
        title={t('auth.confirm.failed')}
        description={
          getApiErrorMessage(mutation.error) +
          ' ' +
          t('auth.confirm.failedDescription')
        }
      >
        <Button asChild size="lg" className="w-full">
          <Link to="/auth">{t('auth.checkEmail.back')}</Link>
        </Button>
      </AuthLayout>
    );
  }
  return (
    <AuthLayout title={t('auth.confirm.title')}>
      <div className="flex justify-center py-6">
        <Spinner className="size-7 text-primary" />
      </div>
    </AuthLayout>
  );
}

/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState, type FormEvent } from 'react';
import { useSearch } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Button, Input, Spinner } from '@shared/components/ui';
import { AuthLayout } from '@shared/components/layouts';
import { FormField } from '@shared/components/form/form-field';
import { Head } from '@shared/components/seo';
import { handleApiError } from '@shared/helpers/error-message.helper';
import { showSuccessNotification } from '@shared/helpers/show-notification.helper';
import { authApi } from '../../api/auth.api';
import { useCompleteSignIn } from '../../hooks/use-complete-sign-in';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

export function VerifyEmail() {
  const { t } = useTranslation();
  const { email, masked } = useSearch({ from: '/_public/auth/verify-email/' });
  const complete = useCompleteSignIn();
  const [code, setCode] = useState('');

  const verify = useMutation({
    mutationFn: authApi.verifyEmail,
    onSuccess: (res) => complete(res),
    onError: handleApiError
  });
  const resend = useMutation({
    mutationFn: authApi.resendVerification,
    onSuccess: () => showSuccessNotification(t('auth.verify.resent')),
    onError: handleApiError
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (code.length === 6) verify.mutate({ email, code });
  };

  return (
    <AuthLayout
      title={t('auth.verify.title')}
      description={t('auth.verify.description', { email: masked ?? email })}
    >
      <Head title={t('auth.verify.title')} />
      <form onSubmit={onSubmit} className="space-y-5">
        <FormField id="code" label={t('auth.verify.code')}>
          <Input
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            className="h-14 text-center font-mono text-2xl tracking-[0.5em]"
          />
        </FormField>
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={code.length !== 6 || verify.isPending}
        >
          {verify.isPending && <Spinner />} {t('auth.verify.submit')}
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="w-full"
          disabled={resend.isPending}
          onClick={() => resend.mutate({ email })}
        >
          {t('auth.verify.resend')}
        </Button>
      </form>
    </AuthLayout>
  );
}

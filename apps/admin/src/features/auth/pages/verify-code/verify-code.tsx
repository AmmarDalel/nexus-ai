/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Button, Input, Spinner } from '@shared/components/ui';
import { AuthLayout } from '@shared/components/layouts';
import { FormField } from '@shared/components/form/form-field';
import { Head } from '@shared/components/seo';
import { handleApiError } from '@shared/helpers/error-message.helper';
import { useStore } from '@shared/store';
import { authApi } from '../../api/auth.api';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

export function VerifyCode() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const signIn = useStore((s) => s.signIn);
  const { email, masked, callbackUrl } = useSearch({
    from: '/_public/auth/verify-code/'
  });
  const [code, setCode] = useState('');

  const mutation = useMutation({
    mutationFn: authApi.verifyCode,
    onSuccess: (res) => {
      signIn({ accessToken: res.accessToken, session: res.session });
      const safe =
        callbackUrl?.startsWith('/') && !callbackUrl.startsWith('//')
          ? callbackUrl
          : '/overview';
      navigate({ to: safe });
    },
    onError: handleApiError
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (code.length === 6) mutation.mutate({ email, code });
  };

  return (
    <AuthLayout
      title={t('auth.code.title')}
      description={t('auth.code.description', { email: masked ?? email })}
      footer={
        <Link to="/auth" className="font-semibold text-primary hover:underline">
          {t('auth.code.back')}
        </Link>
      }
    >
      <Head title={t('auth.code.title')} />
      <form onSubmit={onSubmit} className="space-y-5">
        <FormField id="code" label={t('auth.code.label')}>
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
          disabled={code.length !== 6 || mutation.isPending}
        >
          {mutation.isPending && <Spinner />} {t('auth.code.submit')}
        </Button>
      </form>
    </AuthLayout>
  );
}

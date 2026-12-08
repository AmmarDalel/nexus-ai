/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState, type FormEvent } from 'react';
import { Link } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { MailCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { Button, Input, Spinner } from '@shared/components/ui';
import { AuthLayout } from '@shared/components/layouts';
import { FormField } from '@shared/components/form/form-field';
import { Head } from '@shared/components/seo';
import { handleApiError } from '@shared/helpers/error-message.helper';
import { rules, validate } from '@shared/helpers/validation.helper';
import { authApi } from '../../api/auth.api';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

export function ForgotPassword() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const mutation = useMutation({
    mutationFn: authApi.forgotPassword,
    onError: handleApiError
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = validate(z.object({ email: rules.email() }), { email });
    if (!result.success) return setError(result.errors.email);
    setError(undefined);
    mutation.mutate(result.data);
  };

  return (
    <AuthLayout
      title={t('auth.forgot.title')}
      description={t('auth.forgot.description')}
      footer={
        <Link to="/auth" className="font-semibold text-primary hover:underline">
          {t('auth.checkEmail.back')}
        </Link>
      }
    >
      <Head title={t('auth.forgot.title')} />
      {mutation.isSuccess ? (
        <div className="flex items-start gap-3 rounded-2xl border bg-accent/50 p-4 text-sm">
          <MailCheck className="mt-0.5 size-5 shrink-0 text-primary" />
          {t('auth.forgot.sent')}
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          <FormField id="email" label={t('common.email')} error={error}>
            <Input
              type="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </FormField>
          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={mutation.isPending}
          >
            {mutation.isPending && <Spinner />} {t('auth.forgot.submit')}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}

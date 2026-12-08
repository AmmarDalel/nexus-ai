/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState, type FormEvent } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { Button, Spinner, Switch } from '@shared/components/ui';
import { AuthLayout } from '@shared/components/layouts';
import { FormField } from '@shared/components/form/form-field';
import { PasswordInput } from '@shared/components/form/password-input';
import { Head } from '@shared/components/seo';
import { handleApiError } from '@shared/helpers/error-message.helper';
import { showSuccessNotification } from '@shared/helpers/show-notification.helper';
import { rules, validate } from '@shared/helpers/validation.helper';
import { authApi } from '../../api/auth.api';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

export function ResetPassword() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { token } = useSearch({ from: '/_public/auth/reset-password/' });
  const [password, setPassword] = useState('');
  const [signOutOtherDevices, setSignOutOtherDevices] = useState(true);
  const [error, setError] = useState<string>();

  const mutation = useMutation({
    mutationFn: authApi.resetPassword,
    onSuccess: () => {
      showSuccessNotification(t('auth.reset.done'));
      navigate({ to: '/auth' });
    },
    onError: handleApiError
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = validate(z.object({ password: rules.password() }), {
      password
    });
    if (!result.success) return setError(result.errors.password);
    setError(undefined);
    mutation.mutate({ token, password, signOutOtherDevices });
  };

  return (
    <AuthLayout
      title={t('auth.reset.title')}
      description={t('auth.reset.description')}
    >
      <Head title={t('auth.reset.title')} />
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        <FormField
          id="password"
          label={t('common.password')}
          error={error}
          hint={t('common.passwordRule')}
        >
          <PasswordInput
            autoComplete="new-password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </FormField>
        <label className="flex items-center justify-between gap-3 text-sm">
          {t('auth.reset.signOutOthers')}
          <Switch
            checked={signOutOtherDevices}
            onCheckedChange={setSignOutOtherDevices}
          />
        </label>
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={mutation.isPending}
        >
          {mutation.isPending && <Spinner />} {t('auth.reset.submit')}
        </Button>
      </form>
    </AuthLayout>
  );
}

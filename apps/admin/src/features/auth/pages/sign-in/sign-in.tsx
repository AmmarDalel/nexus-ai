/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState, type FormEvent } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { Button, Input, Spinner } from '@shared/components/ui';
import { AuthLayout } from '@shared/components/layouts';
import { FormField } from '@shared/components/form/form-field';
import { PasswordInput } from '@shared/components/form/password-input';
import { Head } from '@shared/components/seo';
import { handleApiError } from '@shared/helpers/error-message.helper';
import {
  rules,
  validate,
  type FieldErrors
} from '@shared/helpers/validation.helper';
import { authApi } from '../../api/auth.api';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

const schema = () =>
  z.object({ email: rules.email(), password: rules.required() });
type Values = z.infer<ReturnType<typeof schema>>;

export function SignIn() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { callbackUrl } = useSearch({ from: '/_public/auth/' });
  const [values, setValues] = useState<Values>({ email: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors<Values>>({});

  const mutation = useMutation({
    mutationFn: authApi.signIn,
    onSuccess: (res, vars) =>
      navigate({
        to: '/auth/verify-code',
        search: { email: vars.email, masked: res.maskedEmail, callbackUrl }
      }),
    onError: handleApiError
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = validate(schema(), values);
    if (!result.success) return setErrors(result.errors);
    setErrors({});
    mutation.mutate(result.data);
  };

  return (
    <AuthLayout
      title={t('auth.signIn.title')}
      description={t('auth.signIn.description')}
    >
      <Head title={t('auth.signIn.title')} />
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        <FormField id="email" label={t('common.email')} error={errors.email}>
          <Input
            type="email"
            autoComplete="email"
            autoFocus
            value={values.email}
            onChange={(e) => setValues({ ...values, email: e.target.value })}
          />
        </FormField>
        <FormField
          id="password"
          label={t('common.password')}
          error={errors.password}
        >
          <PasswordInput
            autoComplete="current-password"
            value={values.password}
            onChange={(e) => setValues({ ...values, password: e.target.value })}
          />
        </FormField>
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={mutation.isPending}
        >
          {mutation.isPending && <Spinner />} {t('auth.signIn.submit')}
        </Button>
      </form>
    </AuthLayout>
  );
}

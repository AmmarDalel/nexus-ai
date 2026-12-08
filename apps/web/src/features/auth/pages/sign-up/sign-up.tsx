/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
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
  z.object({
    name: rules.required(),
    workspaceName: rules.required(),
    email: rules.email(),
    password: rules.password()
  });
type Values = z.infer<ReturnType<typeof schema>>;

export function SignUp() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [values, setValues] = useState<Values>({
    name: '',
    workspaceName: '',
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState<FieldErrors<Values>>({});
  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues({ ...values, [k]: e.target.value });

  const mutation = useMutation({
    mutationFn: authApi.signUp,
    onSuccess: (res, vars) =>
      navigate({
        to: '/auth/verify-email',
        search: { email: vars.email, masked: res.maskedEmail }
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
      title={t('auth.signUp.title')}
      description={t('auth.signUp.description')}
      footer={
        <>
          {t('auth.signUp.hasAccount')}{' '}
          <Link
            to="/auth"
            className="font-semibold text-primary hover:underline"
          >
            {t('auth.signIn.submit')}
          </Link>
        </>
      }
    >
      <Head title={t('auth.signUp.title')} />
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            id="name"
            label={t('auth.signUp.name')}
            error={errors.name}
          >
            <Input
              autoComplete="name"
              autoFocus
              value={values.name}
              onChange={set('name')}
            />
          </FormField>
          <FormField
            id="workspaceName"
            label={t('auth.signUp.workspace')}
            error={errors.workspaceName}
          >
            <Input
              autoComplete="organization"
              value={values.workspaceName}
              onChange={set('workspaceName')}
            />
          </FormField>
        </div>
        <FormField id="email" label={t('common.email')} error={errors.email}>
          <Input
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={set('email')}
          />
        </FormField>
        <FormField
          id="password"
          label={t('common.password')}
          error={errors.password}
          hint={t('common.passwordRule')}
        >
          <PasswordInput
            autoComplete="new-password"
            value={values.password}
            onChange={set('password')}
          />
        </FormField>
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={mutation.isPending}
        >
          {mutation.isPending && <Spinner />} {t('auth.signUp.submit')}
        </Button>
      </form>
    </AuthLayout>
  );
}

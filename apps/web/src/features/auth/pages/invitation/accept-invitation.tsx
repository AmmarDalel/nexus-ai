/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState, type FormEvent } from 'react';
import { Link, useSearch } from '@tanstack/react-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { Button, Input, Spinner } from '@shared/components/ui';
import { AuthLayout } from '@shared/components/layouts';
import { FormField } from '@shared/components/form/form-field';
import { PasswordInput } from '@shared/components/form/password-input';
import Loading from '@shared/components/loading';
import { Head } from '@shared/components/seo';
import {
  getApiErrorMessage,
  handleApiError
} from '@shared/helpers/error-message.helper';
import {
  rules,
  validate,
  type FieldErrors
} from '@shared/helpers/validation.helper';
import { authApi } from '../../api/auth.api';
import { useCompleteSignIn } from '../../hooks/use-complete-sign-in';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

const schema = () =>
  z.object({ name: rules.required(), password: rules.password() });
type Values = z.infer<ReturnType<typeof schema>>;

export function AcceptInvitation() {
  const { t } = useTranslation();
  const { token } = useSearch({ from: '/_public/auth/invitation/' });
  const complete = useCompleteSignIn();
  const invitation = useQuery({
    queryKey: ['invitation', token],
    queryFn: () => authApi.getInvitation(token)
  });
  const [values, setValues] = useState<Values>({ name: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors<Values>>({});
  const mutation = useMutation({
    mutationFn: authApi.acceptInvitation,
    onSuccess: (res) => complete(res),
    onError: handleApiError
  });

  if (invitation.isPending) return <Loading />;
  if (invitation.isError) {
    return (
      <AuthLayout
        title={t('auth.invitation.invalid')}
        description={getApiErrorMessage(invitation.error)}
      >
        <Button asChild size="lg" className="w-full">
          <Link to="/auth">{t('auth.checkEmail.back')}</Link>
        </Button>
      </AuthLayout>
    );
  }

  const inv = invitation.data;
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = validate(schema(), values);
    if (!result.success) return setErrors(result.errors);
    setErrors({});
    mutation.mutate({ token, ...result.data });
  };

  return (
    <AuthLayout
      title={t('auth.invitation.title', { workspace: inv.workspace })}
      description={t('auth.invitation.description', {
        role: t(`roles.${inv.role}`),
        email: inv.email
      })}
    >
      <Head title={t('auth.invitation.submit')} />
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        <FormField id="name" label={t('auth.signUp.name')} error={errors.name}>
          <Input
            autoComplete="name"
            autoFocus
            value={values.name}
            onChange={(e) => setValues({ ...values, name: e.target.value })}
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
            onChange={(e) => setValues({ ...values, password: e.target.value })}
          />
        </FormField>
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={mutation.isPending}
        >
          {mutation.isPending && <Spinner />} {t('auth.invitation.submit')}
        </Button>
      </form>
    </AuthLayout>
  );
}

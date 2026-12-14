/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { getApiErrorMessage } from '@shared/helpers/error-message.helper';
import {
  getForgotPasswordInputSchema,
  useForgotPasswordMutation,
  type ForgotPasswordInput
} from '../../api/forgot-password';
import { AuthButton } from '../ui/auth-button';
import { AuthField } from '../ui/auth-field';
import { FormAlert } from '../ui/form-alert';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type ForgotPasswordFormProps = {
  defaultEmail?: string;
  onSent: (email: string) => void;
};

export function ForgotPasswordForm({
  defaultEmail = '',
  onSent
}: ForgotPasswordFormProps) {
  const { t } = useTranslation();
  const schema = useMemo(getForgotPasswordInputSchema, []);
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(schema),
    defaultValues: { email: defaultEmail },
    mode: 'onTouched'
  });

  const forgot = useForgotPasswordMutation({
    mutationConfig: { onSuccess: (_, input) => onSent(input.email) }
  });

  return (
    <form
      onSubmit={handleSubmit((input) => forgot.mutate(input))}
      noValidate
      className="grid gap-3.5"
    >
      <AuthField
        id="forgot-email"
        type="email"
        label={t('auth.fields.email')}
        placeholder={t('auth.fields.emailPlaceholder')}
        icon={Mail}
        autoComplete="email"
        inputMode="email"
        autoFocus
        error={errors.email?.message}
        {...register('email')}
      />
      {forgot.isError && (
        <FormAlert>{getApiErrorMessage(forgot.error)}</FormAlert>
      )}
      <AuthButton loading={forgot.isPending}>
        {t('auth.forgotPassword.submit')}
      </AuthButton>
    </form>
  );
}

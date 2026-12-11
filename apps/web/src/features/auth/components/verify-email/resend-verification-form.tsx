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
  getResendVerificationInputSchema,
  useResendVerificationMutation,
  type ResendVerificationInput
} from '../../api/verify-email';
import { AuthButton } from '../ui/auth-button';
import { AuthField } from '../ui/auth-field';
import { AuthHeading } from '../ui/auth-heading';
import { AuthScreen } from '../ui/auth-screen';
import { BackLink } from '../ui/back-link';
import { FormAlert } from '../ui/form-alert';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

/** A confirmation link expired: ask for a new one with the sign-up address. */
export function ResendVerificationForm() {
  const { t } = useTranslation();
  const schema = useMemo(getResendVerificationInputSchema, []);
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<ResendVerificationInput>({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
    mode: 'onTouched'
  });
  const resend = useResendVerificationMutation();

  return (
    <AuthScreen>
      <BackLink>{t('auth.layout.backToSignIn')}</BackLink>
      <AuthHeading
        title={t('auth.verifyEmail.resendTitle')}
        subtitle={t('auth.verifyEmail.resendSubtitle')}
      />
      <form
        onSubmit={handleSubmit((input) => resend.mutate(input))}
        noValidate
        className="grid gap-3.5"
      >
        <AuthField
          id="resend-verification-email"
          type="email"
          label={t('auth.fields.email')}
          placeholder={t('auth.fields.emailPlaceholder')}
          icon={Mail}
          autoComplete="email"
          inputMode="email"
          autoFocus
          readOnly={resend.isSuccess}
          error={errors.email?.message}
          {...register('email')}
        />
        {resend.isSuccess && (
          <FormAlert tone="success">
            {t('auth.verifyEmail.resendDone')} {t('auth.mail.checkSpam')}
          </FormAlert>
        )}
        {resend.isError && (
          <FormAlert>{getApiErrorMessage(resend.error)}</FormAlert>
        )}
        {!resend.isSuccess && (
          <AuthButton loading={resend.isPending}>
            {t('auth.verifyEmail.resendSubmit')}
          </AuthButton>
        )}
      </form>
    </AuthScreen>
  );
}

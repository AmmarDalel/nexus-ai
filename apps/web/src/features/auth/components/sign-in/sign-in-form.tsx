/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { zodResolver } from '@hookform/resolvers/zod';
import { LockKeyhole, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { ERRORS, type SignedInWorkspace } from '@nexus/shared';
import { AUTH_ROUTES } from '@shared/constants/routes';
import { getApiErrorMessage } from '@shared/helpers/error-message.helper';
import {
  getSignInInputSchema,
  useSignInMutation,
  type SignInInput
} from '../../api/sign-in';
import { useResendVerificationMutation } from '../../api/verify-email';
import { hasErrorCode } from '../../helpers/auth-error.helper';
import { AuthButton } from '../ui/auth-button';
import { AuthField } from '../ui/auth-field';
import { FormAlert } from '../ui/form-alert';
import { ResendButton } from '../ui/resend-button';
import { textLinkClass } from '../ui/styles';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type SignInFormProps = {
  defaultEmail?: string;
  onSuccess: (signed: SignedInWorkspace) => void;
};

export function SignInForm({ defaultEmail = '', onSuccess }: SignInFormProps) {
  const { t } = useTranslation();
  const schema = useMemo(getSignInInputSchema, []);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    resetField,
    setFocus,
    formState: { errors }
  } = useForm<SignInInput>({
    resolver: zodResolver(schema),
    defaultValues: { email: defaultEmail, password: '' },
    mode: 'onTouched'
  });

  const signIn = useSignInMutation({
    mutationConfig: {
      onSuccess,
      onError: (error, input) => {
        if (hasErrorCode(error, ERRORS.auth.emailNotVerified)) {
          setUnverifiedEmail(input.email);
          return;
        }
        // Wrong credentials: clear the password and let the user type it again.
        if (hasErrorCode(error, ERRORS.auth.invalidCredentials)) {
          resetField('password');
          setFocus('password');
        }
      }
    }
  });
  const resend = useResendVerificationMutation();

  const submit = handleSubmit((input) => {
    setUnverifiedEmail(null);
    signIn.mutate(input);
  });

  return (
    <form onSubmit={submit} noValidate className="grid gap-3.5">
      <AuthField
        id="sign-in-email"
        type="email"
        label={t('auth.fields.email')}
        placeholder={t('auth.fields.emailPlaceholder')}
        icon={Mail}
        autoComplete="email"
        inputMode="email"
        autoFocus={!defaultEmail}
        error={errors.email?.message}
        {...register('email')}
      />
      <AuthField
        id="sign-in-password"
        type="password"
        label={t('auth.fields.password')}
        placeholder={t('auth.fields.passwordPlaceholder')}
        icon={LockKeyhole}
        autoComplete="current-password"
        autoFocus={!!defaultEmail}
        error={errors.password?.message}
        aside={
          <Link
            to={AUTH_ROUTES.forgotPassword}
            className={textLinkClass('text-[13px]')}
          >
            {t('auth.signIn.forgot')}
          </Link>
        }
        {...register('password')}
      />

      {unverifiedEmail ? (
        <FormAlert
          tone="info"
          action={
            <p className="text-[13px]">
              <ResendButton
                key={unverifiedEmail}
                label={t('auth.signIn.resendVerification')}
                coolDownOnMount={false}
                onResend={() => resend.mutateAsync({ email: unverifiedEmail })}
              />
            </p>
          }
        >
          {t('auth.signIn.notVerified')}
        </FormAlert>
      ) : (
        signIn.isError && (
          <FormAlert>{getApiErrorMessage(signIn.error)}</FormAlert>
        )
      )}

      <AuthButton loading={signIn.isPending || signIn.isSuccess}>
        {t('auth.signIn.submit')}
      </AuthButton>
    </form>
  );
}

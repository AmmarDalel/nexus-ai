/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { ERRORS, type PlatformSignInChallenge } from '@nexus/shared';
import {
  getApiErrorCode,
  getApiErrorMessage
} from '@shared/helpers/error-message.helper';
import {
  getSignInInputSchema,
  useSignInMutation,
  type SignInInput
} from '../api/sign-in';
import { errorTextClass, fieldLabelClass, inputClass } from './styles';
import { SubmitButton } from './submit-button';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type CredentialsFormProps = {
  defaultEmail?: string;
  onChallenge: (challenge: PlatformSignInChallenge, input: SignInInput) => void;
};

/** Step 1: email and password; the API answers with a code sent by email. */
export function CredentialsForm({
  defaultEmail = '',
  onChallenge
}: CredentialsFormProps) {
  const { t } = useTranslation();
  const schema = useMemo(getSignInInputSchema, []);
  const [revealed, setRevealed] = useState(false);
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
      onSuccess: onChallenge,
      onError: (error) => {
        if (getApiErrorCode(error) === ERRORS.auth.invalidCredentials.code) {
          resetField('password');
          setFocus('password');
        }
      }
    }
  });

  return (
    <form
      onSubmit={handleSubmit((input) => signIn.mutate(input))}
      noValidate
      className="grid gap-3"
    >
      <label className={fieldLabelClass}>
        {t('auth.email')}
        <input
          type="email"
          autoComplete="username"
          inputMode="email"
          spellCheck={false}
          autoFocus={!defaultEmail}
          placeholder={t('auth.emailPlaceholder')}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? 'pf-email-error' : undefined}
          className={inputClass}
          {...register('email')}
        />
        {errors.email?.message && (
          <span id="pf-email-error" role="alert" className={errorTextClass}>
            {t(errors.email.message)}
          </span>
        )}
      </label>

      <label className={fieldLabelClass}>
        {t('auth.password')}
        <span className="relative flex">
          <input
            type={revealed ? 'text' : 'password'}
            autoComplete="current-password"
            autoFocus={!!defaultEmail}
            placeholder={t('auth.passwordPlaceholder')}
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={errors.password ? 'pf-password-error' : undefined}
            className={`${inputClass} pe-12`}
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => setRevealed((v) => !v)}
            aria-pressed={revealed}
            aria-label={t(revealed ? 'auth.hidePassword' : 'auth.showPassword')}
            className="absolute end-[5px] top-[5px] grid size-9 cursor-pointer place-items-center rounded-lg text-[#93a7a2] outline-none hover:bg-white/5 hover:text-white focus-visible:ring-3 focus-visible:ring-[#2dd4bf]/40 aria-pressed:text-[#2dd4bf]"
          >
            {revealed ? (
              <EyeOff className="size-[18px]" />
            ) : (
              <Eye className="size-[18px]" />
            )}
          </button>
        </span>
        {errors.password?.message && (
          <span id="pf-password-error" role="alert" className={errorTextClass}>
            {t(errors.password.message)}
          </span>
        )}
      </label>

      {signIn.isError && (
        <p role="alert" className={errorTextClass}>
          {getApiErrorMessage(signIn.error)}
        </p>
      )}

      <SubmitButton loading={signIn.isPending}>
        {t('auth.continue')}
      </SubmitButton>
    </form>
  );
}

/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { LockKeyhole } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { ERRORS } from '@nexus/shared';
import { getApiErrorMessage } from '@shared/helpers/error-message.helper';
import {
  getResetPasswordInputSchema,
  useResetPasswordMutation,
  type ResetPasswordInput
} from '../../api/reset-password';
import { hasErrorCode, isDeadLinkError } from '../../helpers/auth-error.helper';
import { AuthButton } from '../ui/auth-button';
import { AuthField } from '../ui/auth-field';
import { FormAlert } from '../ui/form-alert';
import { PasswordRules } from '../ui/password-rules';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type ResetPasswordFormProps = {
  token: string;
  /** Receives the masked address the confirmation email went to. */
  onDone: (emailHint: string) => void;
  onLinkExpired: () => void;
};

export function ResetPasswordForm({
  token,
  onDone,
  onLinkExpired
}: ResetPasswordFormProps) {
  const { t } = useTranslation();
  const schema = useMemo(getResetPasswordInputSchema, []);
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors }
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(schema),
    defaultValues: { password: '', confirmPassword: '' },
    mode: 'onTouched'
  });
  const [password, confirmPassword] = useWatch({
    control,
    name: ['password', 'confirmPassword']
  });

  const reset = useResetPasswordMutation({
    mutationConfig: {
      onSuccess: (result) => onDone(result.emailHint),
      onError: (error) => {
        if (isDeadLinkError(error)) return onLinkExpired();
        if (hasErrorCode(error, ERRORS.auth.weakPassword)) {
          setError(
            'password',
            { message: 'auth.validation.passwordWeak' },
            { shouldFocus: true }
          );
        }
      }
    }
  });

  const apiError =
    reset.isError &&
    !isDeadLinkError(reset.error) &&
    !hasErrorCode(reset.error, ERRORS.auth.weakPassword);

  return (
    <form
      onSubmit={handleSubmit(({ password }) =>
        reset.mutate({ token, password })
      )}
      noValidate
      className="grid gap-4"
    >
      <AuthField
        id="reset-password"
        type="password"
        label={t('auth.fields.newPassword')}
        icon={LockKeyhole}
        autoComplete="new-password"
        autoFocus
        aria-describedby="reset-password-rules"
        error={errors.password?.message}
        {...register('password')}
      />
      {/* Rules appear as soon as the user starts typing, then follow every keystroke. */}
      {password && (
        <PasswordRules
          id="reset-password-rules"
          value={password}
          confirmation={confirmPassword}
        />
      )}
      <AuthField
        id="reset-password-confirm"
        type="password"
        label={t('auth.fields.confirmPassword')}
        icon={LockKeyhole}
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />
      {apiError && <FormAlert>{getApiErrorMessage(reset.error)}</FormAlert>}
      <AuthButton loading={reset.isPending} shape="pill">
        {t('auth.resetPassword.submit')}
      </AuthButton>
    </form>
  );
}

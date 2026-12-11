/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { LockKeyhole, Mail, UserRound } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { InvitationPreview, SignedInWorkspace } from '@nexus/shared';
import { currentLanguage } from '@i18n/index';
import { getApiErrorMessage } from '@shared/helpers/error-message.helper';
import {
  getAcceptInvitationInputSchema,
  useAcceptInvitationMutation,
  type AcceptInvitationInput
} from '../../api/invitation';
import { AuthButton } from '../ui/auth-button';
import { AuthField } from '../ui/auth-field';
import { FormAlert } from '../ui/form-alert';
import { LegalNotice } from '../ui/legal-notice';
import { PasswordStrength } from '../ui/password-strength';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type InvitationFormProps = {
  token: string;
  preview: InvitationPreview;
  onAccepted: (signed: SignedInWorkspace) => void;
  /** The link died meanwhile, or the address got an account: the page shows why. */
  onUnusable: (error: unknown) => boolean;
};

export function InvitationForm({
  token,
  preview,
  onAccepted,
  onUnusable
}: InvitationFormProps) {
  const { t } = useTranslation();
  const schema = useMemo(getAcceptInvitationInputSchema, []);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors }
  } = useForm<AcceptInvitationInput>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', password: '' },
    mode: 'onTouched'
  });
  const password = useWatch({ control, name: 'password' });

  const accept = useAcceptInvitationMutation({
    mutationConfig: {
      onSuccess: onAccepted,
      onError: (error) => void onUnusable(error)
    }
  });

  return (
    <form
      onSubmit={handleSubmit((input) =>
        accept.mutate({ ...input, token, locale: currentLanguage() })
      )}
      noValidate
      className="grid gap-3.5"
    >
      {/* The address is fixed by the invitation; shown so the password manager saves it. */}
      <AuthField
        id="invitation-email"
        type="email"
        label={t('auth.fields.email')}
        icon={Mail}
        value={preview.email}
        autoComplete="username"
        readOnly
        lockedHint={t('auth.fields.lockedEmail')}
      />
      <AuthField
        id="invitation-name"
        label={t('auth.fields.name')}
        placeholder={t('auth.fields.namePlaceholder')}
        icon={UserRound}
        autoComplete="name"
        autoFocus
        maxLength={100}
        error={errors.name?.message}
        {...register('name')}
      />
      <AuthField
        id="invitation-password"
        type="password"
        label={t('auth.fields.password')}
        placeholder={t('auth.fields.newPasswordPlaceholder')}
        icon={LockKeyhole}
        autoComplete="new-password"
        error={errors.password?.message}
        {...register('password')}
      >
        <PasswordStrength value={password} />
      </AuthField>

      {accept.isError && (
        <FormAlert>{getApiErrorMessage(accept.error)}</FormAlert>
      )}

      <AuthButton loading={accept.isPending || accept.isSuccess}>
        <span className="truncate">
          {t('auth.invitation.submit', { workspace: preview.workspaceName })}
        </span>
      </AuthButton>
      <LegalNotice i18nKey="auth.invitation.legal" />
    </form>
  );
}

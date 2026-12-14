/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  SECTORS,
  TEAM_SIZES,
  TRIAL_DURATION_DAYS,
  type SignUpResult
} from '@nexus/shared';
import { currentLanguage } from '@i18n/index';
import { AUTH_ROUTES } from '@shared/constants/routes';
import { getApiErrorMessage } from '@shared/helpers/error-message.helper';
import {
  SIGN_UP_ACCOUNT_FIELDS,
  getSignUpInputSchema,
  useSignUpMutation,
  type SignUpInput
} from '../../api/sign-up';
import { AuthButton } from '../ui/auth-button';
import { AuthField } from '../ui/auth-field';
import { AuthHeading } from '../ui/auth-heading';
import { AuthScreen } from '../ui/auth-screen';
import { AuthSelect } from '../ui/auth-select';
import { BackLink } from '../ui/back-link';
import { FormAlert } from '../ui/form-alert';
import { LegalNotice } from '../ui/legal-notice';
import { PasswordStrength } from '../ui/password-strength';
import { AuthFootnote } from '../ui/auth-footnote';
import { textLinkClass } from '../ui/styles';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type Step = 'account' | 'company';

type SignUpFormProps = {
  /** Values kept when the user comes back to fix the address. */
  defaultValues?: Partial<SignUpInput>;
  onSuccess: (result: SignUpResult, input: SignUpInput) => void;
};

/**
 * Two steps, one form: the person (name, email, password), then the company. Nothing is sent
 * before the last step, and going back keeps everything typed.
 */
export function SignUpForm({ defaultValues, onSuccess }: SignUpFormProps) {
  const { t } = useTranslation();
  const schema = useMemo(getSignUpInputSchema, []);
  const [step, setStep] = useState<Step>('account');

  const {
    register,
    handleSubmit,
    trigger,
    control,
    setFocus,
    formState: { errors }
  } = useForm<SignUpInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      workspaceName: '',
      teamSize: 'SIZE_1_10',
      sector: 'ONLINE_EDUCATION',
      ...defaultValues
    },
    mode: 'onTouched',
    shouldFocusError: true
  });
  const password = useWatch({ control, name: 'password' });

  const signUp = useSignUpMutation({
    mutationConfig: {
      onSuccess: (result, payload) => onSuccess(result, payload)
    }
  });

  const goToCompany = async () => {
    if (!(await trigger(SIGN_UP_ACCOUNT_FIELDS, { shouldFocus: true }))) return;
    setStep('company');
    // Focus the next field once it is rendered.
    window.requestAnimationFrame(() => setFocus('workspaceName'));
  };

  const submit = handleSubmit(
    (input) => signUp.mutate({ ...input, locale: currentLanguage() }),
    // An account field became invalid (e.g. edited by autofill): show it.
    (invalid) => {
      if (SIGN_UP_ACCOUNT_FIELDS.some((field) => invalid[field]))
        setStep('account');
    }
  );

  const teamSizes = TEAM_SIZES.map((value) => ({
    value,
    label: t(`auth.teamSizes.${value}`)
  }));
  const sectors = SECTORS.map((value) => ({
    value,
    label: t(`auth.sectors.${value}`)
  }));

  return (
    <AuthScreen key={step}>
      {step === 'account' ? (
        <AuthHeading
          title={t('auth.signUp.title')}
          subtitle={t('auth.signUp.subtitle', { days: TRIAL_DURATION_DAYS })}
        />
      ) : (
        <>
          <BackLink onClick={() => setStep('account')}>
            {t('auth.signUp.company.back')}
          </BackLink>
          <AuthHeading
            eyebrow={t('auth.signUp.company.eyebrow')}
            title={t('auth.signUp.company.title')}
            subtitle={t('auth.signUp.company.subtitle')}
          />
        </>
      )}

      <form
        onSubmit={
          step === 'account'
            ? (event) => {
                event.preventDefault();
                void goToCompany();
              }
            : submit
        }
        noValidate
        className="grid gap-3.5"
      >
        {/* Both steps stay mounted: hidden fields keep their values and their registration. */}
        <div hidden={step !== 'account'} className="grid gap-3.5">
          <AuthField
            id="sign-up-name"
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
            id="sign-up-email"
            type="email"
            label={t('auth.fields.email')}
            placeholder={t('auth.fields.emailPlaceholder')}
            icon={Mail}
            autoComplete="email"
            inputMode="email"
            maxLength={254}
            error={errors.email?.message}
            {...register('email')}
          />
          <AuthField
            id="sign-up-password"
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
        </div>

        <div hidden={step !== 'company'} className="grid gap-3.5">
          <AuthField
            id="sign-up-company"
            label={t('auth.fields.companyName')}
            placeholder={t('auth.fields.companyPlaceholder')}
            icon={Building2}
            autoComplete="organization"
            maxLength={80}
            error={errors.workspaceName?.message}
            {...register('workspaceName')}
          />
          <div className="grid gap-3.5 sm:grid-cols-2">
            <AuthSelect
              id="sign-up-team-size"
              label={t('auth.fields.teamSize')}
              options={teamSizes}
              error={errors.teamSize?.message}
              {...register('teamSize')}
            />
            <AuthSelect
              id="sign-up-sector"
              label={t('auth.fields.sector')}
              options={sectors}
              error={errors.sector?.message}
              {...register('sector')}
            />
          </div>
        </div>

        {signUp.isError && (
          <FormAlert>{getApiErrorMessage(signUp.error)}</FormAlert>
        )}

        {step === 'account' ? (
          <AuthButton type="submit">{t('auth.signUp.next')}</AuthButton>
        ) : (
          <AuthButton loading={signUp.isPending}>
            {t('auth.signUp.company.submit')}
          </AuthButton>
        )}

        <LegalNotice i18nKey="auth.signUp.legal" />
      </form>

      <AuthFootnote>
        {t('auth.signUp.hasAccount')}{' '}
        <Link to={AUTH_ROUTES.signIn} className={textLinkClass()}>
          {t('auth.signUp.signIn')}
        </Link>
      </AuthFootnote>
    </AuthScreen>
  );
}

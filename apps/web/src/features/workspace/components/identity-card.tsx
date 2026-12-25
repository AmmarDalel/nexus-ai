/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import {
  cloneElement,
  useMemo,
  useState,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode
} from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil } from 'lucide-react';
import { Controller, useForm, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  SECTORS,
  SUPPORTED_LOCALES,
  TEAM_SIZES,
  WORKSPACE_NAME_LENGTH,
  WORKSPACE_WEBSITE_MAX_LENGTH,
  type WorkspaceSettings
} from '@nexus/shared';
import { LANGUAGES } from '@i18n/index';
import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  cn
} from '@shared/components/ui';
import { handleApiError } from '@shared/helpers/error-message.helper';
import { showSuccessNotification } from '@shared/helpers/show-notification.helper';
import { useUpdateWorkspaceMutation } from '../api/workspace';
import { timeZoneLabel, timeZoneOptions } from '../helpers/time-zone.helper';
import {
  getWorkspaceFormSchema,
  toWorkspaceFormValues,
  toWorkspaceUpdate,
  type WorkspaceFormValues
} from '../helpers/workspace-form.helper';
import { LogoField } from './logo-field';
import {
  cardButtonClass,
  cardSubtitleClass,
  cardTitleClass,
  settingsInputClass,
  settingsLabelClass,
  workspaceCardClass
} from './ui/styles';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type Option = { value: string; label: string };
type ChoiceName = 'sector' | 'teamSize' | 'timezone' | 'defaultLocale';

const FORM_ID = 'workspace-identity-form';

/**
 * Identity and general information of the company. Read first, edited on demand: the card only
 * turns into a form after "Modifier", and saving sends the changed fields alone.
 */
export function IdentityCard({ settings }: { settings: WorkspaceSettings }) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);

  const values = useMemo(() => toWorkspaceFormValues(settings), [settings]);
  const form = useForm<WorkspaceFormValues>({
    resolver: zodResolver(getWorkspaceFormSchema()),
    values,
    // A logo change refreshes the settings: fields being typed keep their value.
    resetOptions: { keepDirtyValues: true },
    mode: 'onTouched'
  });
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty }
  } = form;

  const update = useUpdateWorkspaceMutation({
    onSuccess: (next) => {
      showSuccessNotification(t('common.saved'));
      reset(toWorkspaceFormValues(next));
      setEditing(false);
    },
    onError: handleApiError
  });

  const cancel = () => {
    reset(values);
    setEditing(false);
  };

  const save = handleSubmit((input) => {
    const changes = toWorkspaceUpdate(input, settings);
    if (Object.keys(changes).length === 0) return setEditing(false);
    update.mutate(changes);
  });

  const choices: Record<ChoiceName, Option[]> = {
    sector: SECTORS.map((value) => ({
      value,
      label: t(`auth.sectors.${value}`)
    })),
    teamSize: TEAM_SIZES.map((value) => ({
      value,
      label: t(`auth.teamSizes.${value}`)
    })),
    timezone: editing ? timeZoneOptions(settings.timezone) : [],
    defaultLocale: SUPPORTED_LOCALES.map((value) => ({
      value,
      label: LANGUAGES[value].label
    }))
  };

  const error = (name: keyof WorkspaceFormValues) => {
    const message = errors[name]?.message;
    return message ? t(message) : undefined;
  };

  return (
    <section
      aria-labelledby="workspace-identity-title"
      className={cn(
        workspaceCardClass,
        'transition-[border-color,box-shadow] duration-200 motion-reduce:transition-none',
        editing &&
          'border-[color-mix(in_srgb,var(--primary)_35%,var(--border))] shadow-[0_0_0_4px_color-mix(in_srgb,var(--primary)_8%,transparent),0_10px_30px_-24px_rgb(9_50_44/0.3)]'
      )}
    >
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 id="workspace-identity-title" className={cardTitleClass}>
            {t('workspace.identity.title')}
          </h2>
          <p className={cardSubtitleClass}>
            {t('workspace.identity.description')}
          </p>
        </div>
        {!editing && (
          <Button
            type="button"
            variant="outline"
            className={cn(cardButtonClass, 'shrink-0 gap-[7px] px-3.5')}
            onClick={() => setEditing(true)}
          >
            <Pencil aria-hidden className="size-[15px]" />
            {t('common.edit')}
          </Button>
        )}
      </header>

      <LogoField settings={settings} editing={editing} />

      {editing ? (
        <form
          id={FORM_ID}
          noValidate
          onSubmit={save}
          className="mt-5 grid grid-cols-1 gap-x-5 gap-y-[18px] border-t pt-[22px] sm:grid-cols-2"
        >
          <Field
            id="ws-name"
            label={t('workspace.fields.name')}
            error={error('name')}
          >
            <input
              autoFocus
              autoComplete="organization"
              maxLength={WORKSPACE_NAME_LENGTH.max}
              className={settingsInputClass}
              {...register('name')}
            />
          </Field>
          <ChoiceField
            name="sector"
            control={control}
            options={choices.sector}
            label={t('workspace.fields.sector')}
          />
          <ChoiceField
            name="teamSize"
            control={control}
            options={choices.teamSize}
            label={t('workspace.fields.teamSize')}
          />
          <ChoiceField
            name="timezone"
            control={control}
            options={choices.timezone}
            label={t('workspace.fields.timezone')}
          />
          <ChoiceField
            name="defaultLocale"
            control={control}
            options={choices.defaultLocale}
            label={t('workspace.fields.defaultLocale')}
          />
          <Field
            id="ws-website"
            label={t('workspace.fields.website')}
            error={error('website')}
          >
            <input
              type="url"
              inputMode="url"
              autoComplete="url"
              dir="ltr"
              placeholder="https://"
              maxLength={WORKSPACE_WEBSITE_MAX_LENGTH}
              className={cn(settingsInputClass, 'rtl:text-end')}
              {...register('website')}
            />
          </Field>
          <Field
            id="ws-support-email"
            label={t('workspace.fields.supportEmail')}
            error={error('supportEmail')}
          >
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              dir="ltr"
              maxLength={254}
              placeholder={t('workspace.fields.supportEmailPlaceholder')}
              className={cn(settingsInputClass, 'rtl:text-end')}
              {...register('supportEmail')}
            />
          </Field>
        </form>
      ) : (
        <dl className="mt-5 grid grid-cols-1 gap-x-5 gap-y-[22px] border-t pt-[22px] sm:grid-cols-2">
          <ReadField label={t('workspace.fields.name')}>
            {settings.name}
          </ReadField>
          <ReadField label={t('workspace.fields.sector')}>
            {t(`auth.sectors.${settings.sector}`)}
          </ReadField>
          <ReadField label={t('workspace.fields.teamSize')}>
            {t(`auth.teamSizes.${settings.teamSize}`)}
          </ReadField>
          <ReadField label={t('workspace.fields.timezone')}>
            <bdi>{timeZoneLabel(settings.timezone)}</bdi>
          </ReadField>
          <ReadField label={t('workspace.fields.defaultLocale')}>
            {LANGUAGES[settings.defaultLocale].label}
          </ReadField>
          <ReadField label={t('workspace.fields.website')}>
            {settings.website && (
              <a
                href={settings.website}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-sm text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <bdi>{settings.website}</bdi>
              </a>
            )}
          </ReadField>
          <ReadField label={t('workspace.fields.supportEmail')}>
            {settings.supportEmail && <bdi>{settings.supportEmail}</bdi>}
          </ReadField>
        </dl>
      )}

      {editing && (
        <div className="-mx-6 mt-[22px] -mb-6 flex flex-wrap items-center gap-2 rounded-b-[18px] border-t bg-[color-mix(in_srgb,var(--primary)_5%,var(--card))] px-6 py-3.5 motion-safe:animate-in motion-safe:fade-in max-sm:-mx-[18px] max-sm:-mb-[18px] max-sm:px-[18px]">
          <span
            aria-live="polite"
            className="flex flex-1 items-center gap-2 text-[13px] font-medium"
          >
            <span
              aria-hidden
              className={cn(
                'size-2 rounded-full',
                isDirty
                  ? 'bg-warning shadow-[0_0_0_3px_color-mix(in_srgb,var(--warning)_20%,transparent)]'
                  : 'bg-primary shadow-[0_0_0_3px_color-mix(in_srgb,var(--primary)_18%,transparent)]'
              )}
            />
            {isDirty
              ? t('workspace.identity.dirty')
              : t('workspace.identity.clean')}
          </span>
          <Button
            type="button"
            variant="outline"
            className={cardButtonClass}
            disabled={update.isPending}
            onClick={cancel}
          >
            {t('common.cancel')}
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            className={cardButtonClass}
            disabled={!isDirty || update.isPending}
          >
            {t('common.save')}
          </Button>
        </div>
      )}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Fields                                   */
/* -------------------------------------------------------------------------- */

function Field({
  id,
  label,
  error,
  children
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactElement<InputHTMLAttributes<HTMLInputElement>>;
}) {
  const errorId = `${id}-error`;
  return (
    <div className="grid min-w-0 content-start gap-[7px]">
      <label htmlFor={id} className={settingsLabelClass}>
        {label}
      </label>
      {cloneElement(children, {
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? errorId : undefined
      })}
      {error && (
        <p id={errorId} role="alert" className="text-[12.5px] text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function ChoiceField({
  name,
  label,
  options,
  control
}: {
  name: ChoiceName;
  label: string;
  options: Option[];
  control: Control<WorkspaceFormValues>;
}) {
  const id = `ws-${name}`;
  return (
    <div className="grid min-w-0 content-start gap-[7px]">
      <span id={`${id}-label`} className={settingsLabelClass}>
        {label}
      </span>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Select value={field.value} onValueChange={field.onChange}>
            <SelectTrigger
              id={id}
              ref={field.ref}
              aria-labelledby={`${id}-label`}
              onBlur={field.onBlur}
              className={cn(settingsInputClass, 'justify-between')}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
    </div>
  );
}

function ReadField({
  label,
  children
}: {
  label: string;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <div className="grid min-w-0 gap-1">
      <dt className={settingsLabelClass}>{label}</dt>
      <dd className="min-h-6 truncate text-[14px] font-medium">
        {children || (
          <span className="font-normal text-muted-foreground">
            {t('workspace.identity.empty')}
          </span>
        )}
      </dd>
    </div>
  );
}

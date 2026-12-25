/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useId, useRef, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { WORKSPACE_LOGO, type WorkspaceSettings } from '@nexus/shared';
import { Button, Spinner, cn } from '@shared/components/ui';
import { handleApiError } from '@shared/helpers/error-message.helper';
import {
  showErrorNotification,
  showSuccessNotification
} from '@shared/helpers/show-notification.helper';
import {
  useRemoveWorkspaceLogoMutation,
  useUploadWorkspaceLogoMutation
} from '../api/workspace';
import { cardButtonClass, softButtonClass } from './ui/styles';
import { WorkspaceLogo } from '@shared/components/brand/workspace-logo';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

const ACCEPT = WORKSPACE_LOGO.mimeTypes.join(',');

type LogoFieldProps = {
  settings: WorkspaceSettings;
  /** The buttons appear only while the card is being edited (template v51). */
  editing: boolean;
};

/**
 * Logo of the company. A new image is sent as soon as it is chosen: the API checks and re-encodes
 * it, the checks here only spare an upload that would be refused.
 */
export function LogoField({ settings, editing }: LogoFieldProps) {
  const { t } = useTranslation();
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);

  const upload = useUploadWorkspaceLogoMutation({
    onSuccess: () => showSuccessNotification(t('workspace.logo.updated')),
    onError: handleApiError
  });
  const remove = useRemoveWorkspaceLogoMutation({
    onSuccess: () => showSuccessNotification(t('workspace.logo.removed')),
    onError: handleApiError
  });
  const busy = upload.isPending || remove.isPending;

  const onPick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset, so choosing the same file again still triggers a change.
    event.target.value = '';
    if (!file) return;
    const accepted: readonly string[] = WORKSPACE_LOGO.mimeTypes;
    if (!accepted.includes(file.type))
      return showErrorNotification(t('errors.workspace.logoUnsupported'));
    if (file.size > WORKSPACE_LOGO.maxBytes)
      return showErrorNotification(t('errors.workspace.logoTooLarge'));
    upload.mutate(file);
  };

  return (
    <div className="mt-6 mb-2 flex items-center gap-5">
      <span className="relative">
        <WorkspaceLogo
          name={settings.name}
          logoUrl={settings.logoUrl}
          className="size-[84px] rounded-[20px] text-[28px] tracking-[-0.02em] shadow-[0_10px_24px_-12px_color-mix(in_srgb,var(--primary)_70%,transparent)]"
        />
        {busy && (
          <span className="absolute inset-0 grid place-items-center rounded-[20px] bg-card/70">
            <Spinner className="size-5" />
          </span>
        )}
      </span>

      <div className="grid min-w-0 gap-0.5">
        <b className="text-[14px] font-semibold">{t('workspace.logo.title')}</b>
        <span className="text-[12.5px] text-muted-foreground">
          {t('workspace.logo.hint', {
            size: WORKSPACE_LOGO.minPixels,
            max: WORKSPACE_LOGO.maxBytes / 1024 / 1024
          })}
        </span>
        {editing && (
          <div className="mt-2.5 flex flex-wrap gap-2">
            <input
              ref={input}
              id={inputId}
              type="file"
              accept={ACCEPT}
              hidden
              onChange={onPick}
            />
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              className={cn(cardButtonClass, softButtonClass)}
              onClick={() => input.current?.click()}
            >
              {settings.logoUrl
                ? t('workspace.logo.change')
                : t('workspace.logo.add')}
            </Button>
            {settings.logoUrl && (
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                className={cardButtonClass}
                onClick={() => remove.mutate()}
              >
                {t('workspace.logo.remove')}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

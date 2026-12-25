/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button, EmptyState } from '@shared/components/ui';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

/** The workspace settings could not be loaded: say so and offer to try again. */
export function SettingsLoadError({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <EmptyState
      icon={<AlertCircle />}
      title={t('workspace.loadError.title')}
      description={t('workspace.loadError.description')}
      action={
        <Button variant="outline" size="sm" onClick={onRetry}>
          {t('common.retry')}
        </Button>
      }
    />
  );
}

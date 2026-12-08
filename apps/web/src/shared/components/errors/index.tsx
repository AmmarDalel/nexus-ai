import { useTranslation } from 'react-i18next';
import { RefreshCw, TriangleAlert } from 'lucide-react';
import { Button } from '../ui';

export const MainErrorFallback = () => {
  const { t } = useTranslation();
  return (
    <div role="alert" className="grid h-screen w-full place-items-center px-6">
      <div className="flex max-w-sm flex-col items-center gap-4 text-center">
        <span className="grid size-12 place-items-center rounded-2xl bg-destructive/10 text-destructive">
          <TriangleAlert className="size-6" />
        </span>
        <div>
          <h2 className="text-lg font-semibold">{t('app.errorTitle')}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('app.errorDescription')}
          </p>
        </div>
        <Button onClick={() => window.location.assign(window.location.origin)}>
          <RefreshCw /> {t('app.reload')}
        </Button>
      </div>
    </div>
  );
};

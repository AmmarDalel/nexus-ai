import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Button } from '../ui';

const NotFound = () => {
  const { t } = useTranslation();
  return (
    <div className="grid min-h-[70vh] w-full place-items-center px-6">
      <div className="flex max-w-sm flex-col items-center gap-3 text-center">
        <span className="text-6xl font-semibold tracking-tight text-primary/30">
          404
        </span>
        <h1 className="text-xl font-semibold">{t('app.notFoundTitle')}</h1>
        <p className="text-sm text-muted-foreground">
          {t('app.notFoundDescription')}
        </p>
        <Button asChild className="mt-2">
          <Link to="/">{t('app.backHome')}</Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;

/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Blocks } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@shared/components/ui';
import { Page } from '@shared/components/layouts/parts/page';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

/** Temporary home page: each module adds its own pages under features/<domain>. */
export default function HomePage() {
  const { t } = useTranslation();

  return (
    <Page title={t('home.title')} description={t('home.description')}>
      <EmptyState
        icon={<Blocks />}
        title={t('home.emptyTitle')}
        description={t('home.emptyDescription')}
      />
    </Page>
  );
}

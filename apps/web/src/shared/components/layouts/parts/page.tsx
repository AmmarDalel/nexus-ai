import type { ReactNode } from 'react';
import { PageHeader } from '@shared/components/ui';
import { Head } from '@shared/components/seo';
import { cn } from '@lib/utils';

type PageProps = {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** Conteneur standard d'une page : titre du document, en-tête et contenu. */
export function Page({
  title,
  description,
  actions,
  children,
  className
}: PageProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8',
        className
      )}
    >
      <Head title={title} />
      <PageHeader title={title} description={description} actions={actions} />
      {children}
    </div>
  );
}

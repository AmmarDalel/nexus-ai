/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { lazy, Suspense } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from 'react-error-boundary';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'sonner';

import { queryClient } from '@lib/react-query';
import { MainErrorFallback } from '@shared/components/errors';
import { useApplyTheme } from '@shared/hooks/use-theme';
import { useStore } from '@shared/store';
import type { AppProviderProps } from './types';

// Outils de développement chargés uniquement en local (absents du build de production).
const ReactQueryDevtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-query-devtools').then((m) => ({
        default: m.ReactQueryDevtools
      }))
    )
  : () => null;

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

function AppProvider({ children }: AppProviderProps) {
  useApplyTheme();
  const theme = useStore((s) => s.theme);

  /* ******************************** RENDERING ******************************* */
  return (
    <ErrorBoundary FallbackComponent={MainErrorFallback}>
      <HelmetProvider>
        <QueryClientProvider client={queryClient}>
          <Suspense fallback={null}>
            <ReactQueryDevtools buttonPosition="bottom-left" />
          </Suspense>
          <Toaster position="top-right" richColors closeButton theme={theme} />
          {children}
        </QueryClientProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
}

export default AppProvider;

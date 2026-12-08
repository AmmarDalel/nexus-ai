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
import { DirectionProvider } from '@shared/components/ui';
import { useDirection } from '@shared/hooks/use-direction';
import { useApplyTheme } from '@shared/hooks/use-theme';
import { useStore } from '@shared/store';
import type { AppProviderProps } from './types';

// Dev tools loaded only locally (excluded from the production build).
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
  const dir = useDirection();

  /* ******************************** RENDERING ******************************* */
  return (
    <ErrorBoundary FallbackComponent={MainErrorFallback}>
      <HelmetProvider>
        <DirectionProvider dir={dir}>
          <QueryClientProvider client={queryClient}>
            <Suspense fallback={null}>
              <ReactQueryDevtools buttonPosition="bottom-left" />
            </Suspense>
            <Toaster
              dir={dir}
              position={dir === 'rtl' ? 'top-left' : 'top-right'}
              richColors
              closeButton
              theme={theme}
            />
            {children}
          </QueryClientProvider>
        </DirectionProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
}

export default AppProvider;

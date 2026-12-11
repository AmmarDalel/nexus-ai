/* -------------------------------------------------------------------------- */
/*                                Entry point                                 */
/* -------------------------------------------------------------------------- */

import { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
import * as Sentry from '@sentry/react';

import '@styles/global.css';
import '@i18n/index';

import { env } from '@configs/env';
import RouterProvider from '@shared/provider/RouterProvider';
import logNexus from '@shared/helpers/sentry-logs-helper';
import { initSession } from '@shared/helpers/session.helper';

Sentry.init({
  dsn: env.sentry.dsn || undefined,
  environment: env.environment,
  enabled: !env.isLocal && !!env.sentry.dsn
});

logNexus('ENV', `Console Nexus AI · ${env.environment}`);

// HTTP client ↔ session wiring, before the first request.
initSession();

const rootElement = document.getElementById('root')!;
if (!rootElement.innerHTML) {
  ReactDOM.createRoot(rootElement).render(
    <StrictMode>
      <RouterProvider />
    </StrictMode>
  );
}

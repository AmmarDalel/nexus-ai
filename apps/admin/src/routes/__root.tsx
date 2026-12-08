import type { QueryClient } from '@tanstack/react-query';
import { createRootRouteWithContext, Outlet } from '@tanstack/react-router';
import AppProvider from '@shared/provider';

type AppRootContext = {
  queryClient: QueryClient;
  isAuthenticated: boolean;
};

export const Route = createRootRouteWithContext<AppRootContext>()({
  component: () => (
    <AppProvider>
      <Outlet />
    </AppProvider>
  )
});

/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import {
  RouterProvider as NativeRouterProvider,
  createRouter
} from '@tanstack/react-router';

import { queryClient } from '@lib/react-query';
import Loading from '@shared/components/loading';
import NotFound from '@shared/components/not-found';
import { useStore } from '@shared/store';
import { routeTree } from '../../routeTree.gen';

/* -------------------------------------------------------------------------- */
/*                                  Provider                                  */
/* -------------------------------------------------------------------------- */

const router = createRouter({
  routeTree,
  context: {
    queryClient,
    isAuthenticated: undefined!
  },
  defaultPreload: 'intent',
  defaultPendingComponent: Loading,
  defaultNotFoundComponent: NotFound
});

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function RouterProvider() {
  const authenticatedUser = useStore((s) => s.authenticatedUser);

  return (
    <NativeRouterProvider
      router={router}
      context={{ isAuthenticated: !!authenticatedUser }}
    />
  );
}

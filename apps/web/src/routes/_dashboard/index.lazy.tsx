import { createLazyFileRoute } from '@tanstack/react-router';
import HomePage from '@features/home/pages/home';

export const Route = createLazyFileRoute('/_dashboard/')({
  component: HomePage
});

import { createLazyFileRoute } from '@tanstack/react-router';
import MemberDetailPage from '@features/team/pages/member-detail';

export const Route = createLazyFileRoute('/_dashboard/team/members/$memberId')({
  component: MemberDetailPage
});

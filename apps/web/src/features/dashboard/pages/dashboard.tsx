/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Bot,
  Library,
  MessageCircle,
  Plug,
  Users
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Permission } from '@nexus/shared';
import {
  Avatar,
  AvatarFallback,
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Skeleton,
  initials
} from '@shared/components/ui';
import { ChannelBadge } from '@shared/components/channel-badge';
import { Page } from '@shared/components/layouts/parts/page';
import { formatRelative } from '@shared/helpers/format.helper';
import { usePermission } from '@shared/hooks/use-permission';
import { useSession } from '@shared/hooks/use-session';
import { analyticsQuery } from '@features/analytics/api/analytics.api';
import {
  ChannelBreakdown,
  OverviewStats
} from '@features/analytics/components/overview-stats';
import { conversationsQuery } from '@features/inbox/api/inbox.api';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

const STEPS: Array<{
  to: '/settings/channels' | '/knowledge' | '/assistant' | '/settings/members';
  key: string;
  icon: typeof Plug;
  permission: Permission;
}> = [
  {
    to: '/settings/channels',
    key: 'channels',
    icon: Plug,
    permission: 'channels:manage'
  },
  {
    to: '/knowledge',
    key: 'knowledge',
    icon: Library,
    permission: 'knowledge:manage'
  },
  { to: '/assistant', key: 'assistant', icon: Bot, permission: 'ai:configure' },
  {
    to: '/settings/members',
    key: 'members',
    icon: Users,
    permission: 'members:manage'
  }
];

export function Dashboard() {
  const { t } = useTranslation();
  const session = useSession();
  const canAnalytics = usePermission('analytics:read');
  const analytics = useQuery({ ...analyticsQuery(30), enabled: canAnalytics });
  const recent = useQuery(conversationsQuery({ status: 'OPEN', limit: 6 }));
  const steps = STEPS.filter((s) =>
    session?.permissions.includes(s.permission)
  );
  const firstName = session?.user.name.split(' ')[0] ?? '';

  return (
    <Page
      title={t('dashboard.greeting', { name: firstName })}
      description={t('dashboard.subtitle', { workspace: session?.tenant.name })}
    >
      {canAnalytics && (
        <OverviewStats data={analytics.data} loading={analytics.isPending} />
      )}

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.recent')}</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link to="/inbox">
                {t('dashboard.openInbox')} <ArrowRight />
              </Link>
            </Button>
          </CardHeader>
          {recent.isPending ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : recent.data?.nodes.length ? (
            <ul className="-mx-2 divide-y">
              {recent.data.nodes.map((c) => (
                <li key={c.id}>
                  <Link
                    to="/inbox/$conversationId"
                    params={{ conversationId: c.id }}
                    className="flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-muted"
                  >
                    <Avatar className="size-9">
                      <AvatarFallback>
                        {initials(c.contact.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold">
                          {c.contact.name}
                        </span>
                        <ChannelBadge channel={c.channel} />
                      </span>
                      <span className="block truncate text-[13px] text-muted-foreground">
                        {c.lastMessagePreview}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {formatRelative(c.lastMessageAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<MessageCircle />}
              title={t('inbox.empty')}
              description={t('dashboard.recentEmpty')}
            />
          )}
        </Card>

        <div className="space-y-4">
          {steps.length > 0 && (
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>{t('dashboard.setup')}</CardTitle>
                  <CardDescription>
                    {t('dashboard.setupDescription')}
                  </CardDescription>
                </div>
              </CardHeader>
              <ol className="space-y-1.5">
                {steps.map((s, i) => (
                  <li key={s.key}>
                    <Link
                      to={s.to}
                      className="group flex items-center gap-3 rounded-xl border p-3 text-sm hover:border-primary/40 hover:bg-accent/40"
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-xs font-semibold text-accent-foreground">
                        {i + 1}
                      </span>
                      <span className="flex-1 font-medium">
                        {t(`dashboard.steps.${s.key}`)}
                      </span>
                      <s.icon className="size-4 text-muted-foreground group-hover:text-primary" />
                    </Link>
                  </li>
                ))}
              </ol>
            </Card>
          )}
          {canAnalytics && <ChannelBreakdown data={analytics.data} />}
        </div>
      </div>
    </Page>
  );
}

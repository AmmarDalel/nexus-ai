/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Skeleton, cn } from '@shared/components/ui';
import { useWorkspaceSettings } from '../api/workspace';
import { IdentityCard } from '../components/identity-card';
import { SettingsLoadError } from '../components/settings-load-error';
import { SubscriptionCard } from '../components/subscription-card';
import { workspaceCardClass } from '../components/ui/styles';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

const layoutClass =
  'grid items-start gap-5 min-[1180px]:grid-cols-[minmax(0,1.7fr)_minmax(320px,1fr)]';

/** "Team and access › Workspace": the company's identity next to its subscription. */
export default function WorkspaceSettingsPage() {
  const settings = useWorkspaceSettings();

  if (settings.isError)
    return <SettingsLoadError onRetry={() => void settings.refetch()} />;

  if (!settings.data)
    return (
      <div className={layoutClass} aria-busy>
        <Skeleton className={cn(workspaceCardClass, 'h-[520px] border-0')} />
        <Skeleton className={cn(workspaceCardClass, 'h-[420px] border-0')} />
      </div>
    );

  return (
    <div className={layoutClass}>
      <IdentityCard settings={settings.data} />
      <SubscriptionCard subscription={settings.data.subscription} />
    </div>
  );
}

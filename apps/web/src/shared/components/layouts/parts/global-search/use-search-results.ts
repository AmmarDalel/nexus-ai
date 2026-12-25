/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useMemo } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import type { LucideIcon } from 'lucide-react';
import { LogOut, SunMoon, UserPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  can,
  type Paginated,
  type Permission,
  type WorkspaceMemberItem
} from '@nexus/shared';
import { http } from '@lib/api-client';
import { WORKSPACE_MEMBER_ENDPOINTS } from '@shared/constants/api-endpoints';
import { NAVIGATION } from '@shared/constants/navigation';
import { findMatch } from '@shared/helpers/text-match.helper';
import { useDebounce } from '@shared/hooks/use-debounce';
import { useToggleTheme } from '@shared/hooks/use-theme';
import { useStore } from '@shared/store';

/* -------------------------------------------------------------------------- */
/*                                    Types                                   */
/* -------------------------------------------------------------------------- */

export type SearchGroup = 'quick' | 'pages' | 'actions' | 'members';

export type SearchKind = 'page' | 'action' | 'member';

export type SearchItem = {
  id: string;
  kind: SearchKind;
  label: string;
  /** Secondary text after the label (a member's email). */
  detail?: string;
  icon?: LucideIcon;
  /** A member is shown with their avatar instead of an icon. */
  avatar?: { id: string; name: string };
  /** `origin`: the search field, where a visual effect may start from. */
  run: (origin: HTMLElement | null) => void;
};

export type SearchSection = { group: SearchGroup; items: SearchItem[] };

type StaticItem = SearchItem & { group: 'pages' | 'actions' };

/* -------------------------------------------------------------------------- */
/*                                  Constants                                 */
/* -------------------------------------------------------------------------- */

/** Members are searched on the server from this many characters: fewer would match everyone. */
export const MEMBER_QUERY_MIN_LENGTH = 2;
const MEMBER_RESULTS_LIMIT = 5;
const MEMBER_SEARCH_DELAY_MS = 250;

const allowed = (role: Parameters<typeof can>[0], permission?: Permission) =>
  !permission || can(role, permission);

/* -------------------------------------------------------------------------- */
/*                                    Hook                                    */
/* -------------------------------------------------------------------------- */

type Options = {
  /** Sign-out asks for confirmation first: the caller owns that dialog. */
  onSignOut: () => void;
};

/**
 * What the global search offers for `query`:
 * - empty query: every page and action the member may use (quick access);
 * - otherwise: matching pages and actions (accents and case ignored, best match first), then
 *   the matching members, searched on the server, for those who may manage the team.
 */
export function useSearchResults(query: string, { onSignOut }: Options) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toggleTheme = useToggleTheme();
  const role = useStore((s) => s.session?.role);

  const staticItems = useMemo<StaticItem[]>(() => {
    const pages = NAVIGATION.flatMap((section) => section.items)
      .filter((item) => allowed(role, item.permission))
      .flatMap((item): StaticItem[] => {
        const label = t(item.label);
        return [
          { to: item.to, label, icon: item.icon },
          ...(item.sections ?? [])
            .filter((sub) => allowed(role, sub.permission))
            .map((sub) => ({
              to: sub.to,
              label: `${label} › ${t(sub.label)}`,
              icon: sub.icon
            }))
        ].map(({ to, label, icon }) => ({
          id: `page:${to}`,
          group: 'pages',
          kind: 'page',
          label,
          icon,
          run: () => void navigate({ to })
        }));
      });

    const actions: (StaticItem & { permission?: Permission })[] = [
      {
        id: 'action:invite',
        group: 'actions',
        kind: 'action',
        label: t('search.actions.invite'),
        icon: UserPlus,
        permission: 'members:manage',
        run: () => void navigate({ to: '/team', search: { invite: true } })
      },
      {
        id: 'action:theme',
        group: 'actions',
        kind: 'action',
        label: t('search.actions.theme'),
        icon: SunMoon,
        run: (origin) => toggleTheme(origin)
      },
      {
        id: 'action:sign-out',
        group: 'actions',
        kind: 'action',
        label: t('search.actions.signOut'),
        icon: LogOut,
        run: onSignOut
      }
    ];

    return [
      ...pages,
      ...actions.filter((action) => allowed(role, action.permission))
    ];
  }, [t, role, navigate, toggleTheme, onSignOut]);

  const term = query.trim();
  const members = useMemberResults(term, can(role, 'members:manage'));

  const sections = useMemo<SearchSection[]>(() => {
    if (!term) return [{ group: 'quick', items: staticItems }];

    const ranked = staticItems
      .map((item) => ({ item, match: findMatch(item.label, term) }))
      .filter(({ match }) => match)
      .sort((a, b) => a.match!.start - b.match!.start)
      .map(({ item }) => item);

    return [
      { group: 'pages', items: ranked.filter((i) => i.group === 'pages') },
      { group: 'actions', items: ranked.filter((i) => i.group === 'actions') },
      { group: 'members', items: members.items }
    ].filter((section): section is SearchSection => section.items.length > 0);
  }, [term, staticItems, members.items]);

  return { sections, searchingMembers: members.pending };
}

/* -------------------------------------------------------------------------- */
/*                               Member results                               */
/* -------------------------------------------------------------------------- */

const searchKeys = {
  members: (term: string) => ['search', 'members', term] as const
};

/** Members whose name or email contains `term`, asked to the server once typing pauses. */
function useMemberResults(term: string, enabled: boolean) {
  const navigate = useNavigate();
  const debounced = useDebounce(term, MEMBER_SEARCH_DELAY_MS);
  const active = enabled && debounced.length >= MEMBER_QUERY_MIN_LENGTH;
  const wanted = enabled && term.length >= MEMBER_QUERY_MIN_LENGTH;

  const query = useQuery({
    queryKey: searchKeys.members(debounced),
    queryFn: ({ signal }) =>
      http.get<Paginated<WorkspaceMemberItem>>(
        WORKSPACE_MEMBER_ENDPOINTS.list,
        {
          params: { search: debounced, page: 1, limit: MEMBER_RESULTS_LIMIT },
          signal
        }
      ),
    enabled: active,
    // The previous results stay while the next ones load: the list does not flicker.
    placeholderData: keepPreviousData,
    staleTime: 30_000
  });

  const items = useMemo<SearchItem[]>(
    () =>
      wanted && active
        ? (query.data?.nodes ?? []).map((member) => ({
            id: `member:${member.id}`,
            kind: 'member',
            label: member.name,
            detail: member.email,
            avatar: { id: member.userId, name: member.name },
            run: () =>
              void navigate({
                to: '/team/members/$memberId',
                params: { memberId: member.id }
              })
          }))
        : [],
    [wanted, active, query.data, navigate]
  );

  // Still typing, or the request for the current text has not answered yet.
  const pending = wanted && (debounced !== term || query.isFetching);

  return { items, pending };
}

/* -------------------------------------------------------------------------- */
/*                       Translations EN · Global search                      */
/* -------------------------------------------------------------------------- */

import type { SEARCH_FR } from '../fr/search';

export const SEARCH_EN: typeof SEARCH_FR = {
  label: 'Global search',
  placeholder: 'Search for a page, a member, an action…',
  results: 'Search results',
  groups: {
    quick: 'Quick access',
    pages: 'Pages',
    actions: 'Actions',
    members: 'Members'
  },
  kinds: {
    page: 'Page',
    action: 'Action',
    member: 'Member'
  },
  actions: {
    invite: 'Invite members',
    theme: 'Switch between light and dark theme',
    signOut: 'Sign out'
  },
  searching: 'Searching members…',
  emptyTitle: 'No results for “{{query}}”',
  emptyHint: 'Try the name of a page or a member.',
  count_one: '{{count}} result',
  count_other: '{{count}} results',
  keys: {
    navigate: 'navigate',
    open: 'open',
    close: 'close',
    enter: 'Enter',
    escape: 'Esc'
  }
};

/* -------------------------------------------------------------------------- */
/*                       Translations AR · Global search                      */
/* -------------------------------------------------------------------------- */

import type { SEARCH_FR } from '../fr/search';

export const SEARCH_AR: typeof SEARCH_FR = {
  label: 'البحث الشامل',
  placeholder: 'ابحث عن صفحة أو عضو أو إجراء…',
  results: 'نتائج البحث',
  groups: {
    quick: 'وصول سريع',
    pages: 'الصفحات',
    actions: 'الإجراءات',
    members: 'الأعضاء'
  },
  kinds: {
    page: 'صفحة',
    action: 'إجراء',
    member: 'عضو'
  },
  actions: {
    invite: 'دعوة أعضاء',
    theme: 'التبديل بين المظهر الفاتح والداكن',
    signOut: 'تسجيل الخروج'
  },
  searching: 'جارٍ البحث عن الأعضاء…',
  emptyTitle: 'لا توجد نتائج لـ « {{query}} »',
  emptyHint: 'جرّب اسم صفحة أو اسم عضو.',
  count_one: '{{count}} نتيجة',
  count_other: '{{count}} نتيجة',
  keys: {
    navigate: 'للتنقل',
    open: 'للفتح',
    close: 'للإغلاق',
    enter: 'Enter',
    escape: 'Esc'
  }
};

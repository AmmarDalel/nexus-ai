/* -------------------------------------------------------------------------- */
/*                           Translations AR · Team                           */
/* -------------------------------------------------------------------------- */

import { ROLE_LABELS } from '@nexus/shared';
import type { TEAM_FR } from '../fr/team';

// Arabic has six plural forms: i18next falls back to `_other` for the ones not listed here, so the
// counted labels are phrased to read correctly with any number.
export const TEAM_AR: typeof TEAM_FR = {
  title: 'الفريق والصلاحيات',
  description: 'أدِر أعضاء فريقك وتحكّم في صلاحيات وصولهم إلى المنصة.',
  invite: 'دعوة أعضاء',
  you: 'أنت',
  roles: ROLE_LABELS.ar,
  roleDescriptions: {
    OWNER: 'تحكّم كامل في مساحة العمل والاشتراك والفوترة',
    ADMIN:
      'يدير العمليات اليومية: الأعضاء والقنوات والذكاء الاصطناعي وقاعدة المعرفة والأتمتة والإحصاءات',
    SUPERVISOR: 'يشرف على فريقه: يوزّع المحادثات ويتابع الأداء',
    AGENT: 'يردّ على المحادثات المسندة إليه بمساعدة Copilot'
  },
  status: {
    ACTIVE: 'نشط',
    SUSPENDED: 'معلّق',
    INVITED: 'مدعو',
    EXPIRED: 'انتهت صلاحية الدعوة'
  },
  sections: {
    label: 'أقسام الفريق',
    members: 'الأعضاء',
    workspace: 'مساحة العمل',
    roles: 'الأدوار',
    plan: 'الخطة والفوترة'
  },
  stats: {
    label: 'ملخص الفريق',
    filtered: 'مُصفّى',
    menu: 'خيارات: {{label}}',
    filterBy: 'تصفية القائمة: {{status}}',
    active_one: 'عضو نشط',
    active_other: 'الأعضاء النشطون',
    ofTotal: 'من أصل {{count}}',
    showActive: 'عرض الأعضاء النشطين',
    invited_one: 'دعوة معلّقة',
    invited_other: 'الدعوات المعلّقة',
    showInvitations: 'عرض الدعوات',
    resendAll: 'إعادة إرسال الكل',
    sent: 'أُرسلت {{when}}',
    resend: 'إعادة الإرسال',
    noInvitation: 'لا توجد دعوات معلّقة',
    inviteShort: 'دعوة',
    suspended_one: 'حساب معلّق',
    suspended_other: 'الحسابات المعلّقة',
    showSuspended: 'عرض الحسابات المعلّقة',
    reactivateAll: 'إعادة تفعيل الكل',
    seen: 'آخر ظهور {{when}}',
    allActive: 'كل الحسابات نشطة',
    roles: 'توزيع الأدوار',
    members_one: 'عضو',
    members_other: 'أعضاء',
    showRoles: 'عرض الأدوار'
  },
  filters: {
    search: 'ابحث عن عضو…',
    role: 'التصفية حسب الدور',
    allRoles: 'كل الأدوار',
    status: 'التصفية حسب الحالة',
    allStatuses: 'كل الحالات',
    reset: 'إعادة تعيين عوامل التصفية'
  },
  view: {
    label: 'طريقة العرض',
    list: 'قائمة',
    grid: 'شبكة'
  },
  table: {
    caption: 'أعضاء مساحة العمل',
    member: 'العضو',
    role: 'الدور',
    status: 'الحالة',
    lastActivity: 'آخر نشاط',
    actions: 'الإجراءات'
  },
  activity: {
    invitedBy: 'دعاه {{name}}',
    never: 'لم يسجّل الدخول بعد',
    invited: 'دُعي {{when}}',
    expired: 'انتهت صلاحية الرابط'
  },
  pagination: {
    label: 'ترقيم الصفحات',
    range_one: 'عرض {{from}} إلى {{to}} من أصل {{count}}',
    range_other: 'عرض {{from}} إلى {{to}} من أصل {{count}}',
    previous: 'الصفحة السابقة',
    next: 'الصفحة التالية',
    page: 'الصفحة {{page}}'
  },
  empty: {
    title: 'لم يتم العثور على أي عضو',
    description: 'عدّل البحث أو عوامل التصفية.'
  },
  loadError: {
    title: 'تعذّر تحميل الفريق',
    description: 'تحقّق من اتصالك ثم أعد المحاولة.'
  },
  actions: {
    menu: 'إجراءات {{name}}',
    open: 'عرض الملف الشخصي',
    changeRole: 'تغيير الدور',
    suspend: 'تعليق',
    reactivate: 'إعادة التفعيل',
    remove: 'إزالة من مساحة العمل',
    resend: 'إعادة إرسال الدعوة',
    revoke: 'إلغاء الدعوة'
  },
  inviteDialog: {
    title: 'دعوة أعضاء',
    description: 'يتلقّون رابطًا صالحًا لمدة {{days}} أيام.',
    emails: 'عناوين البريد، مفصولة بفواصل',
    emailsPlaceholder: 'karim@company.com, sara@company.com',
    emailsHint: 'حتى {{max}} عنوانًا في المرة الواحدة.',
    role: 'الدور',
    submit: 'إرسال الدعوات',
    pending: 'جارٍ الإرسال…',
    required: 'أدخل عنوانًا واحدًا على الأقل.',
    invalid: 'عنوان غير صالح: {{emails}}',
    tooMany: 'لا يمكن تجاوز {{max}} عنوانًا في المرة الواحدة.',
    sent_one: 'تم إرسال الدعوة إلى {{email}}.',
    sent_other: 'تم إرسال الدعوات ({{count}}).',
    failed: 'لم تُرسل إلى {{email}}: {{reason}}'
  },
  roleDialog: {
    title: 'تغيير الدور',
    note: 'يُطبَّق الدور الجديد فورًا على جميع أجهزته.',
    submit: 'حفظ',
    pending: 'جارٍ الحفظ…',
    success: 'أصبح دور {{name}}: {{role}}.'
  },
  confirm: {
    suspend: {
      title: 'تعليق {{name}}؟',
      description:
        'لن يتمكّن <b>{{name}}</b> من تسجيل الدخول، وتُغلق جلساته فورًا. يمكنك إعادة تفعيل وصوله في أي وقت.',
      confirm: 'تعليق',
      success: 'تم تعليق وصول {{name}}.'
    },
    reactivate: {
      title: 'إعادة تفعيل {{name}}؟',
      description: 'سيتمكّن <b>{{name}}</b> من تسجيل الدخول مجددًا بالدور نفسه.',
      confirm: 'إعادة التفعيل',
      success: 'تمت استعادة وصول {{name}}.'
    },
    remove: {
      title: 'إزالة {{name}}؟',
      description:
        'يفقد <b>{{name}}</b> الوصول فورًا ويُحذف حسابه. لا يمكن التراجع عن هذا الإجراء.',
      confirm: 'إزالة',
      success: 'تمت إزالة {{name}} من مساحة العمل.'
    },
    revoke: {
      title: 'إلغاء الدعوة؟',
      description: 'لن يعمل الرابط المرسل إلى <b>{{email}}</b> بعد الآن.',
      confirm: 'إلغاء الدعوة',
      success: 'تم إلغاء الدعوة.'
    },
    keep: 'رجوع',
    pending: 'لحظة…'
  },
  resent: 'تمت إعادة إرسال الدعوة إلى {{email}}.',
  time: {
    standalone: {
      now: 'الآن',
      minutes: 'منذ {{count}} د',
      hours: 'منذ {{count}} س',
      yesterday: 'أمس',
      days: 'منذ {{count}} ي',
      date: '{{date}}'
    },
    inline: {
      now: 'الآن',
      minutes: 'منذ {{count}} د',
      hours: 'منذ {{count}} س',
      yesterday: 'أمس',
      days: 'منذ {{count}} ي',
      date: 'في {{date}}'
    }
  },
  grid: {
    since: 'منذ {{date}}',
    expires: 'تنتهي في {{date}}'
  },
  selection: {
    label: 'إجراءات على التحديد',
    count_one: 'المحدد: {{count}}',
    count_other: 'المحدد: {{count}}',
    all: 'تحديد الكل',
    row: 'تحديد {{name}}',
    changeRole: 'تغيير الدور…',
    resend: 'إعادة الإرسال',
    remove: 'إزالة',
    clear: 'إلغاء التحديد'
  },
  bulk: {
    namesAndOthers_one: '{{names}} وآخرون ({{count}})',
    namesAndOthers_other: '{{names}} وآخرون ({{count}})',
    failed_one: 'تعذّر تنفيذ إجراءات ({{count}}): {{reason}}',
    failed_other: 'تعذّر تنفيذ إجراءات ({{count}}): {{reason}}',
    suspend: {
      title_one: 'تعليق الأعضاء ({{count}})؟',
      title_other: 'تعليق الأعضاء ({{count}})؟',
      description_one:
        'لن يتمكّن الأعضاء المحددون من تسجيل الدخول، وتُغلق جلساتهم فورًا. يمكنك إعادة تفعيل وصولهم في أي وقت.',
      description_other:
        'لن يتمكّن الأعضاء المحددون من تسجيل الدخول، وتُغلق جلساتهم فورًا. يمكنك إعادة تفعيل وصولهم في أي وقت.',
      confirm: 'تعليق',
      success_one: 'تم تعليق الوصول ({{count}}).',
      success_other: 'تم تعليق الوصول ({{count}}).'
    },
    reactivate: {
      title_one: 'إعادة تفعيل الحسابات ({{count}})؟',
      title_other: 'إعادة تفعيل الحسابات ({{count}})؟',
      description_one:
        'سيتمكّن الأعضاء المحددون من تسجيل الدخول مجددًا بأدوارهم السابقة.',
      description_other:
        'سيتمكّن الأعضاء المحددون من تسجيل الدخول مجددًا بأدوارهم السابقة.',
      confirm: 'إعادة التفعيل',
      success_one: 'تمت استعادة الوصول ({{count}}).',
      success_other: 'تمت استعادة الوصول ({{count}}).'
    },
    remove: {
      title_one: 'إزالة الأشخاص ({{count}})؟',
      title_other: 'إزالة الأشخاص ({{count}})؟',
      description_one:
        'يُسحب الوصول فورًا: تُحذف حسابات الأعضاء وتُلغى الدعوات. لا يمكن التراجع عن هذا الإجراء.',
      description_other:
        'يُسحب الوصول فورًا: تُحذف حسابات الأعضاء وتُلغى الدعوات. لا يمكن التراجع عن هذا الإجراء.',
      confirm: 'إزالة',
      success_one: 'تمت الإزالة من مساحة العمل ({{count}}).',
      success_other: 'تمت الإزالة من مساحة العمل ({{count}}).'
    },
    changeRole: {
      title_one: 'تغيير دور الأعضاء ({{count}}) إلى {{role}}؟',
      title_other: 'تغيير دور الأعضاء ({{count}}) إلى {{role}}؟',
      description_one: 'يُطبَّق الدور الجديد فورًا على كل أجهزتهم.',
      description_other: 'يُطبَّق الدور الجديد فورًا على كل أجهزتهم.',
      confirm: 'تغيير الدور',
      success_one: 'أصبح الأعضاء ({{count}}) بدور {{role}}.',
      success_other: 'أصبح الأعضاء ({{count}}) بدور {{role}}.'
    },
    resend: {
      title_one: 'إعادة إرسال الدعوات ({{count}})؟',
      title_other: 'إعادة إرسال الدعوات ({{count}})؟',
      description_one: 'يُرسل رابط جديد إلى كل عنوان.',
      description_other: 'يُرسل رابط جديد إلى كل عنوان.',
      confirm: 'إعادة الإرسال',
      success_one: 'تمت إعادة إرسال الدعوات ({{count}}).',
      success_other: 'تمت إعادة إرسال الدعوات ({{count}}).'
    }
  },
  detail: {
    back: 'الأعضاء',
    memberSince: 'عضو منذ {{date}}',
    selfNote: 'هذا حسابك: يدير وصولك مسؤول آخر.',
    suspendedTitle: 'الوصول معلّق',
    suspendedDescription:
      'لم يعد بإمكان هذا العضو تسجيل الدخول. تُحفظ بياناته وسجلّه.',
    tabs: {
      label: 'تفاصيل العضو',
      info: 'المعلومات',
      permissions: 'الصلاحيات',
      activity: 'النشاط الأخير'
    },
    info: {
      title: 'المعلومات',
      description: 'هوية الحساب ووصوله وأمانه.',
      profile: 'الملف الشخصي',
      access: 'الوصول والأمان',
      name: 'الاسم الكامل',
      email: 'البريد الإلكتروني',
      joinedAt: 'عضو منذ',
      role: 'الدور',
      signInMethod: 'طريقة تسجيل الدخول',
      password: 'البريد الإلكتروني وكلمة المرور',
      lastActivity: 'آخر نشاط'
    },
    activity: {
      title: 'النشاط الأخير',
      description:
        'عمليات تسجيل الدخول وتغييرات الدور والوصول، من الأحدث إلى الأقدم.',
      empty: 'لا يوجد نشاط بعد',
      error: 'تعذّر تحميل النشاط',
      by: 'بواسطة {{name}}',
      types: {
        CREATED_WORKSPACE: 'أنشأ مساحة العمل',
        JOINED: 'انضم إلى مساحة العمل',
        SIGNED_IN: 'تسجيل دخول',
        PASSWORD_CHANGED: 'تغيير كلمة المرور',
        ROLE_CHANGED: 'تغيير الدور: {{from}} ← {{to}}',
        SUSPENDED: 'تعليق الوصول',
        REACTIVATED: 'استعادة الوصول'
      }
    },
    permissions: {
      title: 'الصلاحيات',
      description: 'يمنحها دور {{role}} · {{count}} من أصل {{total}}',
      compare: 'مقارنة الأدوار',
      excluded: 'غير مشمولة في هذا الدور'
    },
    notFound: {
      title: 'هذا العضو لم يعد موجودًا',
      description: 'ربما تمت إزالته من مساحة العمل.',
      back: 'العودة إلى الأعضاء'
    }
  },
  roleCards: {
    label: 'الأدوار المتاحة',
    members_one: 'عضو',
    members_other: 'أعضاء',
    permissions: '{{count}} من أصل {{total}} صلاحية',
    showMembers: 'عرض الأعضاء: {{role}}'
  },
  matrix: {
    title: 'الأدوار والصلاحيات',
    description:
      'ما يستطيع كل دور القيام به في مساحة العمل. الأدوار ثابتة ومتطابقة لجميع الفرق.',
    feature: 'الميزة',
    allowed: 'مسموح',
    denied: 'غير مسموح'
  },
  permissions: {
    workspaceManage: 'إدارة مساحة العمل',
    billingManage: 'إدارة الاشتراك والفوترة',
    membersManage: 'إدارة الأعضاء',
    channelsManage: 'ربط القنوات',
    aiConfigure: 'إعداد الذكاء الاصطناعي',
    knowledgeManage: 'إدارة قاعدة المعرفة',
    automationsManage: 'إنشاء عمليات الأتمتة',
    conversationsReadAll: 'عرض كل المحادثات',
    conversationsReadTeam: 'عرض محادثات فريقه',
    conversationsReadAssigned: 'عرض المحادثات المسندة إليه',
    conversationsAssign: 'توزيع المحادثات',
    conversationsReply: 'الرد على العملاء',
    copilotUse: 'استخدام AI Copilot',
    analyticsRead: 'عرض الإحصاءات',
    analyticsReadAgents: 'عرض أداء الوكلاء'
  }
};

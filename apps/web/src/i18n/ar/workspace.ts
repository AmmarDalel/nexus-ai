/* -------------------------------------------------------------------------- */
/*                        Translations AR · Workspace                         */
/* -------------------------------------------------------------------------- */

import type { WORKSPACE_FR } from '../fr/workspace';

// Arabic plurals fall back to _other: those labels read correctly for any count.

export const WORKSPACE_AR: typeof WORKSPACE_FR = {
  status: {
    TRIAL: 'تجربة',
    TRIAL_ENDED: 'انتهت التجربة',
    ACTIVE: 'نشط',
    SUSPENDED: 'معلّق',
    DEACTIVATED: 'معطّل'
  },
  loadError: {
    title: 'تعذّر تحميل مساحة العمل',
    description: 'تعذّر استرجاع إعدادات مساحة العمل.'
  },
  identity: {
    title: 'هوية الشركة',
    description:
      'تظهر لفريقك وفي أداة الدردشة وفي الرسائل المرسلة إلى العملاء.',
    dirty: 'تعديلات غير محفوظة',
    clean: 'لا توجد تعديلات',
    empty: 'غير محدد'
  },
  fields: {
    name: 'اسم الشركة',
    sector: 'القطاع',
    teamSize: 'الحجم',
    timezone: 'المنطقة الزمنية',
    defaultLocale: 'اللغة الافتراضية',
    website: 'الموقع الإلكتروني',
    supportEmail: 'بريد الدعم',
    supportEmailPlaceholder: 'support@company.com'
  },
  logo: {
    title: 'الشعار',
    hint: 'صورة مربعة PNG أو JPEG أو WebP، {{size}} بكسل على الأقل، {{max}} ميغابايت كحد أقصى',
    add: 'إضافة',
    change: 'تغيير',
    remove: 'حذف',
    updated: 'تم تحديث الشعار',
    removed: 'تم حذف الشعار'
  },
  validation: {
    required: 'حقل إلزامي',
    invalid: 'قيمة غير صالحة',
    tooLong: 'القيمة طويلة جدًا'
  },
  subscription: {
    title: 'الاشتراك',
    manage: 'عرض الخطة والفوترة',
    headline: {
      TRIAL: 'تجربة مجانية',
      TRIAL_ENDED: 'انتهت التجربة',
      ACTIVE: 'اشتراك نشط',
      SUSPENDED: 'اشتراك معلّق',
      DEACTIVATED: 'مساحة عمل معطّلة'
    },
    detail: {
      TRIAL: 'فترة التجربة جارية',
      TRIAL_ENDED: 'انتهت فترة التجربة',
      ACTIVE: 'جميع ميزات مساحة العمل متاحة',
      SUSPENDED: 'الوصول إلى مساحة العمل معلّق',
      DEACTIVATED: 'لم يعد الوصول إلى مساحة العمل ممكنًا'
    },
    trialEnds: 'تنتهي في {{date}}',
    trialEnded: 'انتهت في {{date}}',
    lastDay: 'آخر يوم في التجربة',
    daysLeft_one: 'الأيام المتبقية: {{count}}',
    daysLeft_other: 'الأيام المتبقية: {{count}}'
  },
  team: {
    title: 'الفريق',
    manage: 'إدارة الأعضاء',
    unavailable: 'أرقام الفريق غير متاحة.',
    active_one: 'الأعضاء النشطون',
    active_other: 'الأعضاء النشطون',
    invited_one: 'دعوات قيد الانتظار',
    invited_other: 'دعوات قيد الانتظار',
    suspended_one: 'حسابات معلّقة',
    suspended_other: 'حسابات معلّقة'
  },
  plan: {
    eyebrow: 'اشتراكك',
    team: 'فريقك',
    teamHint: 'اليوم',
    meters: {
      ACTIVE: 'الأعضاء النشطون',
      INVITED: 'دعوات قيد الانتظار',
      SUSPENDED: 'حسابات معلّقة'
    },
    details: 'تفاصيل الاشتراك',
    detailsHint: 'معلومات مساحة عمل Nexus AI الخاصة بك.',
    rows: {
      status: 'الحالة',
      createdAt: 'تاريخ إنشاء مساحة العمل',
      trialEndsAt: 'نهاية التجربة'
    },
    billingSoon:
      'سيظهر هنا اختيار الخطة ووسائل الدفع والفواتير فور إطلاق الفوترة.'
  }
};

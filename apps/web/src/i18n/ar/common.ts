/* -------------------------------------------------------------------------- */
/*                              Translations AR                               */
/* -------------------------------------------------------------------------- */

import type { Translations } from '../fr/common';
import { AUTH_AR } from './auth';
import { SEARCH_AR } from './search';
import { TEAM_AR } from './team';
import { WORKSPACE_AR } from './workspace';

export const TRANSLATIONS_AR: Translations = {
  app: {
    loading: 'جارٍ التحميل…',
    errorTitle: 'حدث خطأ ما',
    errorDescription: 'تعذّر عرض الصفحة. أعد التحميل للمحاولة مرة أخرى.',
    reload: 'إعادة التحميل',
    notFoundTitle: 'الصفحة غير موجودة',
    notFoundDescription: 'هذه الصفحة غير موجودة أو تم نقلها.',
    backHome: 'العودة إلى الرئيسية'
  },
  common: {
    save: 'حفظ',
    saved: 'تم حفظ التغييرات',
    cancel: 'إلغاء',
    delete: 'حذف',
    create: 'إنشاء',
    edit: 'تعديل',
    search: 'بحث…',
    all: 'الكل',
    actions: 'إجراءات',
    status: 'الحالة',
    name: 'الاسم',
    email: 'البريد الإلكتروني',
    createdAt: 'تاريخ الإنشاء',
    never: 'أبدًا',
    none: 'لا شيء',
    confirmDelete: 'هل تؤكد الحذف؟',
    previous: 'السابق',
    next: 'التالي',
    pageOf: 'الصفحة {{page}} من {{total}}',
    theme: 'المظهر',
    light: 'فاتح',
    dark: 'داكن',
    language: 'اللغة',
    required: 'حقل مطلوب',
    invalidEmail: 'عنوان بريد إلكتروني غير صالح',
    copy: 'نسخ',
    copied: 'تم النسخ',
    enabled: 'مفعّل',
    disabled: 'معطّل',
    retry: 'إعادة المحاولة',
    close: 'إغلاق'
  },
  nav: {
    main: 'عام',
    home: 'الرئيسية',
    workspace: 'مساحة العمل',
    team: 'الفريق والصلاحيات',
    label: 'التنقل الرئيسي',
    collapse: 'طيّ القائمة',
    expand: 'توسيع القائمة',
    account: 'حسابي',
    accountMenu: 'قائمة الحساب، {{name}}',
    signOut: 'تسجيل الخروج'
  },
  signOutDialog: {
    title: 'هل تريد حقًا تسجيل الخروج؟',
    description:
      'أنت على وشك مغادرة مساحة العمل <b>{{workspace}}</b>. تبقى بياناتك محفوظة وستجدها عند تسجيل الدخول القادم.',
    cancel: 'لا، البقاء متصلًا',
    confirm: 'نعم، سجّل خروجي',
    pending: 'جارٍ تسجيل الخروج…'
  },
  home: {
    title: 'الرئيسية',
    description: 'مساحة عملك على Nexus AI.',
    emptyTitle: 'الأساس جاهز',
    emptyDescription:
      'ستُضاف الوحدات (صندوق الوارد، جهات الاتصال، المساعد الذكي…) هنا، كلٌّ منها في features/<domain>.'
  },
  auth: AUTH_AR,
  search: SEARCH_AR,
  team: TEAM_AR,
  workspace: WORKSPACE_AR,
  errors: {
    errorTitle: 'خطأ',
    successTitle: 'تمّت العملية بنجاح',
    unknown: 'خطأ غير معروف',
    network: 'تعذّر الاتصال بالخادم. تحقّق من اتصالك بالشبكة.',
    nest: {
      notFound: 'المسار غير موجود',
      unauthorized: 'سجّل الدخول للمتابعة',
      accessDenied: 'ليس لديك إذن بتنفيذ هذا الإجراء',
      validation: 'بعض المعلومات غير صالحة',
      unexpectedError: 'حدث خطأ غير متوقع. حاول مرة أخرى بعد لحظات',
      tooManyRequests: 'محاولات كثيرة، يُرجى الانتظار قليلًا',
      conflict: 'يتعارض هذا الإجراء مع بيانات موجودة',
      resourceNotFound: 'العنصر غير موجود'
    },
    auth: {
      invalidCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
      sessionExpired: 'انتهت صلاحية جلستك. سجّل الدخول من جديد',
      emailNotVerified: 'لم يتم تأكيد بريدك الإلكتروني بعد',
      accountSuspended: 'تم تعليق وصولك إلى مساحة العمل هذه',
      workspaceSuspended: 'مساحة العمل هذه معلّقة',
      invalidOrExpiredLink: 'هذا الرابط غير صالح أو انتهت صلاحيته',
      invalidOrExpiredCode: 'هذا الرمز غير صالح أو انتهت صلاحيته',
      tooManyAttempts: 'محاولات فاشلة كثيرة. حاول مرة أخرى بعد بضع دقائق',
      wrongCurrentPassword: 'كلمة المرور الحالية غير صحيحة',
      samePassword: 'يجب أن تختلف كلمة المرور الجديدة عن الحالية',
      weakPassword: 'كلمة المرور لا تستوفي قواعد الأمان',
      invalidOrigin: 'تم رفض الطلب لأسباب أمنية'
    },
    member: {
      memberNotFound: 'العضو غير موجود',
      roleNotManageable: 'لا يمكنك إدارة عضو بهذا الدور',
      cannotManageSelf: 'لا يمكنك تعديل صلاحياتك بنفسك',
      emailAlreadyMember: 'هذا الشخص عضو بالفعل في مساحة العمل',
      invitationNotFound: 'الدعوة غير موجودة',
      emailAlreadyRegistered: 'هذا العنوان مستخدم بالفعل في حساب على Nexus AI',
      invitationLimitReached: 'تم بلوغ الحد اليومي للدعوات. حاول مرة أخرى غدًا'
    },
    workspace: {
      workspaceNotFound: 'مساحة العمل غير موجودة',
      logoRequired: 'اختر صورة للشعار',
      logoUnsupported: 'يجب أن يكون الشعار صورة بصيغة PNG أو JPEG أو WebP',
      logoTooLarge: 'يجب ألا يتجاوز حجم الشعار 2 ميغابايت',
      logoTooSmall: 'يجب ألا تقل أبعاد الشعار عن 128 × 128 بكسل'
    },
    storage: {
      storageUnavailable: 'التخزين غير متاح مؤقتًا',
      storageObjectNotFound: 'الملف غير موجود'
    }
  }
};

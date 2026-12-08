/* -------------------------------------------------------------------------- */
/*                              Translations AR                               */
/* -------------------------------------------------------------------------- */

// Error messages (errors.*) map the codes of the @nexus/shared catalog.

import type { Translations } from '../fr/common';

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
    retry: 'إعادة المحاولة'
  },
  nav: {
    main: 'عام',
    home: 'الرئيسية',
    collapse: 'طيّ القائمة',
    expand: 'توسيع القائمة'
  },
  home: {
    title: 'الرئيسية',
    description: 'مساحة عملك على Nexus AI.',
    emptyTitle: 'الأساس جاهز',
    emptyDescription:
      'ستُضاف الوحدات (صندوق الوارد، جهات الاتصال، المساعد الذكي…) هنا، كلٌّ منها في features/<domain>.'
  },
  errors: {
    errorTitle: 'خطأ',
    successTitle: 'تمّت العملية بنجاح',
    unknown: 'خطأ غير معروف',
    network: 'تعذّر الاتصال بالخادم. تحقّق من اتصالك بالشبكة.',
    nest: {
      notFound: 'المسار غير موجود',
      validation: 'بعض المعلومات غير صالحة',
      unexpectedError: 'حدث خطأ غير متوقع. حاول مرة أخرى بعد قليل',
      tooManyRequests: 'محاولات كثيرة جدًا، يرجى الانتظار قليلًا'
    },
    storage: {
      storageUnavailable: 'التخزين غير متاح مؤقتًا',
      storageObjectNotFound: 'الملف غير موجود'
    }
  }
};

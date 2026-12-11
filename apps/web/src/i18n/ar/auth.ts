/* -------------------------------------------------------------------------- */
/*                           Translations AR · Auth                           */
/* -------------------------------------------------------------------------- */

import { ROLE_LABELS, SECTOR_LABELS } from '@nexus/shared';

import type { AUTH_FR } from '../fr/auth';

export const AUTH_AR: typeof AUTH_FR = {
  layout: {
    home: 'Nexus AI، العودة إلى تسجيل الدخول',
    privacy: 'الخصوصية',
    terms: 'الشروط',
    help: 'المساعدة',
    legalNav: 'روابط قانونية',
    backToSignIn: 'العودة إلى تسجيل الدخول'
  },
  fields: {
    email: 'البريد الإلكتروني المهني',
    emailPlaceholder: 'name@company.com',
    password: 'كلمة المرور',
    passwordPlaceholder: 'كلمة المرور الخاصة بك',
    newPasswordPlaceholder: '8 أحرف على الأقل',
    newPassword: 'كلمة المرور الجديدة',
    confirmPassword: 'تأكيد كلمة المرور',
    name: 'الاسم الكامل',
    namePlaceholder: 'سارة العلوي',
    companyName: 'اسم الشركة',
    companyPlaceholder: 'أكاديمية لومن',
    teamSize: 'حجم الفريق',
    sector: 'القطاع',
    showPassword: 'إظهار كلمة المرور',
    hidePassword: 'إخفاء كلمة المرور',
    lockedEmail: 'عنوان محدد في الدعوة'
  },
  validation: {
    emailRequired: 'أدخل عنوان بريدك الإلكتروني.',
    emailInvalid: 'أدخل عنوان بريد إلكتروني صالحًا، مثل name@company.com.',
    passwordRequired: 'أدخل كلمة المرور.',
    passwordTooLong: 'يجب ألا تتجاوز كلمة المرور 128 حرفًا.',
    passwordWeak: 'كلمة المرور لا تستوفي جميع القواعد بعد.',
    passwordMismatch: 'الإدخالان غير متطابقين.',
    nameRequired: 'أدخل اسمك الكامل.',
    nameLength: 'يجب أن يتراوح طول الاسم بين 2 و100 حرف.',
    companyRequired: 'أدخل اسم شركتك.',
    companyLength: 'يجب أن يتراوح طول الاسم بين 2 و80 حرفًا.',
    unsafeName:
      'لا يمكن أن يحتوي الاسم على رابط أو بريد إلكتروني أو الرمزين < >.',
    choiceRequired: 'اختر أحد الخيارات.'
  },
  password: {
    strengthLabel: 'قوة كلمة المرور',
    strength: {
      1: 'ضعيفة',
      2: 'متوسطة',
      3: 'جيدة',
      4: 'قوية'
    },
    rulesLabel: 'قواعد كلمة المرور',
    ruleMet: '(مستوفاة)',
    ruleUnmet: '(غير مستوفاة)',
    rules: {
      length: '8 أحرف على الأقل',
      uppercase: 'حرف لاتيني كبير',
      digit: 'رقم واحد',
      symbol: 'رمز خاص',
      match: 'الإدخالان متطابقان'
    }
  },
  teamSizes: {
    SIZE_1_10: 'من 1 إلى 10',
    SIZE_11_50: 'من 11 إلى 50',
    SIZE_51_200: 'من 51 إلى 200',
    SIZE_201_PLUS: 'أكثر من 200'
  },
  sectors: SECTOR_LABELS.ar,
  roles: ROLE_LABELS.ar,
  mail: {
    openGmail: 'فتح Gmail',
    openOutlook: 'فتح Outlook',
    resend: 'إعادة إرسال الرابط',
    resendIn: 'إعادة الإرسال بعد {{seconds}} ث',
    resent: 'تم إرسال رابط جديد للتو.',
    nothingReceived: 'لم يصلك شيء؟',
    checkSpam: 'لا تنسَ التحقق من مجلد الرسائل غير المرغوب فيها.',
    sentTo: 'أُرسل إلى',
    validUntil: 'صالح حتى',
    validForMinutes: '{{minutes}} دقيقة',
    validForHours: '{{hours}} ساعة',
    securityNote:
      'حفاظًا على أمانك، هذا الرابط صالح لمدة محدودة ولمرة واحدة فقط.'
  },
  signIn: {
    seo: 'تسجيل الدخول',
    title: 'مرحبًا بعودتك',
    subtitle: 'سجّل الدخول إلى مساحة عملك على Nexus AI.',
    forgot: 'نسيت كلمة المرور؟',
    submit: 'تسجيل الدخول',
    noAccount: 'ليس لديك حساب بعد؟',
    createWorkspace: 'إنشاء مساحة عمل',
    sessionExpired: 'انتهت صلاحية جلستك. سجّل الدخول من جديد.',
    notVerified:
      'لم يتم تأكيد بريدك الإلكتروني بعد. افتح الرابط الذي أرسلناه إليك لتفعيل مساحة عملك.',
    resendVerification: 'إعادة إرسال رسالة التأكيد',
    verificationResent:
      'إذا كان هناك تسجيل قيد الانتظار لهذا العنوان، فقد تم إرسال رابط جديد للتو.'
  },
  signUp: {
    seo: 'إنشاء مساحة عمل',
    title: 'أنشئ مساحة عملك',
    subtitle: 'تجربة مجانية لمدة {{days}} يومًا، دون بطاقة بنكية.',
    next: 'متابعة',
    legal:
      'بإنشاء مساحة عمل، فإنك توافق على <terms>شروط الاستخدام</terms> و<privacy>سياسة الخصوصية</privacy> الخاصة بـ Nexus AI.',
    hasAccount: 'لديك حساب بالفعل؟',
    signIn: 'تسجيل الدخول',
    company: {
      eyebrow: 'الخطوة الأخيرة',
      title: 'عرّفنا بشركتك',
      subtitle: 'ستصبح مساحة عملك، معزولة عن مساحات العملاء الآخرين.',
      submit: 'إنشاء مساحة عملي',
      back: 'تعديل معلوماتي'
    },
    checkEmail: {
      seo: 'تأكيد بريدك الإلكتروني',
      title: 'أكّد عنوان بريدك الإلكتروني',
      subtitle:
        'افتح الرابط الذي أرسلناه للتو لتفعيل مساحة عملك. الرابط صالح لمدة {{hours}} ساعة.',
      otherAddress: 'استخدام عنوان آخر'
    }
  },
  verifyEmail: {
    seo: 'تفعيل مساحة عملك',
    pending: 'جارٍ تفعيل مساحة عملك…',
    pendingHint: 'نتحقق من الرابط، لن يستغرق ذلك سوى لحظة.',
    successTitle: 'مساحة عملك جاهزة',
    successSubtitle: 'مرحبًا {{name}}، تم تأكيد بريدك الإلكتروني.',
    redirecting: 'إعادة التوجيه إلى مساحة عملك خلال {{seconds}} ث',
    goToWorkspace: 'الانتقال إلى مساحة عملي',
    expiredTitle: 'انتهت صلاحية هذا الرابط',
    expiredSubtitle:
      'حفاظًا على أمانك، تنتهي صلاحية رابط التأكيد بعد {{hours}} ساعة ولا يعمل إلا مرة واحدة.',
    expiredAction: 'الحصول على رابط جديد',
    resendTitle: 'الحصول على رابط جديد',
    resendSubtitle:
      'أدخل العنوان الذي استخدمته عند التسجيل وسنرسل إليك رابط تأكيد جديدًا.',
    resendSubmit: 'إرسال الرابط',
    resendDone:
      'إذا كان هناك تسجيل قيد الانتظار لهذا العنوان، فقد تم إرسال رابط جديد للتو.'
  },
  forgotPassword: {
    seo: 'نسيت كلمة المرور',
    title: 'نسيت كلمة المرور؟',
    subtitle:
      'أدخل البريد الإلكتروني لحسابك وسنرسل إليك رابطًا لاختيار كلمة مرور جديدة، صالحًا لمدة {{minutes}} دقيقة.',
    submit: 'إرسال الرابط',
    sentTitle: 'تحقّق من بريدك الوارد',
    sentSubtitle:
      'إذا كان هناك حساب بهذا العنوان، فستتلقى رابطًا لاختيار كلمة مرور جديدة.'
  },
  resetPassword: {
    seo: 'كلمة مرور جديدة',
    title: 'اختر كلمة مرور جديدة',
    submit: 'حفظ كلمة المرور',
    doneTitle: 'تم تحديث كلمة المرور',
    doneSubtitle:
      'تم تسجيل الخروج من جميع أجهزتك. أُرسلت رسالة تأكيد إلى <b>{{email}}</b>.',
    doneNotYou: 'لست أنت؟',
    doneSecure: 'أمّن حسابك',
    expiredTitle: 'انتهت صلاحية هذا الرابط',
    expiredSubtitle:
      'حفاظًا على أمانك، تنتهي صلاحية رابط إعادة التعيين بعد {{minutes}} دقيقة ولا يعمل إلا مرة واحدة.',
    expiredAction: 'الحصول على رابط جديد'
  },
  invitation: {
    seo: 'دعوة',
    loading: 'جارٍ تحميل الدعوة…',
    invitedBy: '<b>{{name}}</b> يدعوك بصفة {{role}}',
    invitedAs: 'أنت مدعو بصفة {{role}}',
    title: 'انضم إلى فريقك',
    subtitle: 'أنشئ حسابك للرد على العملاء عبر جميع القنوات، بمساعدة Nova.',
    submit: 'الانضمام إلى {{workspace}}',
    legal:
      'بانضمامك إلى مساحة العمل هذه، فإنك توافق على <terms>شروط الاستخدام</terms> و<privacy>سياسة الخصوصية</privacy> الخاصة بـ Nexus AI.',
    notYou: 'ليس هذا عنوانك؟',
    expiredTitle: 'هذه الدعوة لم تعد صالحة',
    expiredSubtitle:
      'انتهت صلاحيتها أو استُخدمت من قبل أو أُلغيت. اطلب من أحد مسؤولي فريقك إرسال دعوة جديدة.',
    registeredTitle: 'لديك حساب بالفعل',
    registeredSubtitle:
      'هذا العنوان مرتبط بالفعل بحساب على Nexus AI. سجّل الدخول به، أو اطلب دعوة على عنوان آخر.'
  },
  welcome: 'مرحبًا بك في {{workspace}}!',
  signedOut: 'تم تسجيل خروجك.'
};

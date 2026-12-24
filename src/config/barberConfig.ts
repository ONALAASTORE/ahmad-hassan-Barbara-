/**
 * ============================================================================
 * ملف الإعدادات المركزي لصالون أحمد حسن للحلاقة (Ahmad Hassan Barber)
 * ============================================================================
 * يمكنك تعديل جميع بيانات الصالون، ساعات العمل، رقم الواتساب، قائمة الخدمات والأسعار،
 * أدوات الحلاقة، صور المعرض، وتقييمات العملاء من هذا الملف مباشرة.
 *
 * ملاحظة: أي تعديلات تجريها عبر "لوحة تعديل الموقع" في أسفل الصفحة تُحفظ تلقائياً
 * في متصفحك (localStorage) للمعاينة الفورية، ويمكنك نسخها ولصقها هنا للنشر الدائم.
 */

export type ServiceCategory = "classic" | "fades" | "beard" | "shaves";
export type PriceMode = "fixed" | "consultation";
export type ToolIconKey = "clippers" | "shears" | "razor" | "styling";
export type HeroHighlightIconKey = "scissors" | "sparkles" | "star" | "clock" | "shield" | "mappin";
export type FaqCategoryId = "booking" | "grooming" | "policies";
export type WorkingDayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export type ReviewStatus = "approved" | "pending" | "hidden";
export type AppointmentRequestStatus = "pending" | "confirmed" | "completed" | "cancelled";
export type AnnouncementTone = "gold" | "closed" | "info";

export interface BusinessConfig {
  /** اسم الصالون الظاهر في الشعار والعنوان الرئيسي */
  name: string;
  /** الاسم بالإنجليزية */
  brandEn: string;
  /** معرف إنستغرام الرسمي */
  handle: string;
  /** رابط صفحة إنستغرام */
  instagramUrl: string;
  /** عدد المنشورات الظاهر في بطاقة إنستغرام */
  instagramPostsCount: string;
  /** الشعار النصي (Tagline) */
  tagline: string;
  /** اسم المنطقة المختصر */
  locationLabel: string;
  /** العنوان الكامل */
  addressFull: string;
  /** رمز الموقع على خرائط جوجل (Plus Code) */
  plusCode: string;
  /** ساعات العمل اليومية */
  hours: string;
  /** نص حالة الدوام (مفتوح / مغلق وتفاصيل الأيام) */
  hoursStatusText: string;
  /** حالة الاستقبال الحالية (true = مفتوح، false = مغلق) */
  isOpen: boolean;
  /** رقم الهاتف للعرض */
  phoneDisplay: string;
  /** الرقم المختصر */
  phoneShort: string;
  /** رقم الواتساب الدولي بدون + أو مسافات (يُستخدم في جميع أزرار التواصل) */
  whatsappNumber: string;
  /** نص زر التواصل الرئيسي (الافتراضي: تواصل معنا) */
  ctaLabel?: string;
  /** نص رسالة الواتساب الافتراضية للتواصل العام */
  bookingMessageTemplate: string;
  /** نص رسالة الواتساب عند الاستفسار عن خدمة محددة (استخدم {service} و {price}) */
  serviceBookingTemplate: string;
  /** رابط الاتجاهات على خرائط جوجل */
  directionsUrl: string;
  /** رابط تضمين خريطة جوجل (iframe src) */
  mapEmbedUrl: string;
  /** التقييم العام (مثال: 5.0) */
  rating: string;
  /** عدد التقييمات الأساسي */
  reviewCount: number;
  /** تفعيل شريط الإعلان / العطلة أعلى الموقع */
  announcementEnabled?: boolean;
  /** نص الإعلان أو تنبيه العطلة */
  announcementText?: string;
  /** نمط لون شريط الإعلان */
  announcementTone?: AnnouncementTone;
}

export interface BrandImagesConfig {
  /** صورة الشعار / الحساب */
  logo: string;
  /** الصورة الرئيسية في قسم البداية (Hero) */
  heroFeatured: string;
  /** صورة الواجهة الخارجية الحقيقية للصالون (لتجربة الدخول ثلاثية الأبعاد) */
  storefrontExterior: string;
  /** صورة الصالون الداخلية الحقيقية (للمشهد الداخلي ونقاط التفاعل) */
  salonInterior: string;
}

export interface MenuItem {
  id: string;
  category: ServiceCategory;
  categoryLabel: string;
  name: string;
  duration: string;
  /** نوع التسعير: fixed = سعر محدد بالليرة اللبنانية، consultation = حسب الاستشارة / اسأل الحلاق */
  priceMode: PriceMode;
  /** السعر بالليرة اللبنانية فقط (مثال: 900,000 L.L.) */
  priceLbp: string;
  /** النص البديل عند اختيار تسعير "حسب الاستشارة" */
  consultationLabel: string;
  description: string;
  featuredImage?: string;
}

export interface BarberToolItem {
  id: string;
  iconKey: ToolIconKey;
  title: string;
  subtitle: string;
  description: string;
  specLabel: string;
}

export interface ShowcaseItem {
  id: string;
  image: string;
  title: string;
  category: string;
  filterCategory?: ServiceCategory | "salon";
  caption: string;
  styleNote?: string;
  instagramUrl: string;
}

export interface ComboPackageItem {
  id: string;
  name: string;
  badge: string;
  duration: string;
  includedItems: string[];
  regularPriceLbp: string;
  comboPriceLbp: string;
  description: string;
  featured?: boolean;
}

export interface BeforeAfterItem {
  id: string;
  category: ServiceCategory;
  categoryLabel: string;
  title: string;
  subtitle: string;
  beforeImage: string;
  afterImage: string;
  styleNote: string;
}

export interface BeforeAfterStylePreset {
  id: string;
  shortLabel: string;
  categoryLabel: string;
  title: string;
  subtitle: string;
  styleNote: string;
  thumb: string;
  sampleBeforeImage?: string;
  afterImage: string;
  isRealPair?: boolean;
}

export interface HeroHighlightItem {
  id: string;
  iconKey: HeroHighlightIconKey;
  title: string;
  desc: string;
}

export interface FaqConfigItem {
  id: string;
  category: FaqCategoryId;
  categoryLabel: string;
  question: string;
  answer: string;
}

export interface WorkingDaySchedule {
  key: WorkingDayKey;
  labelAr: string;
  isOpen: boolean;
  hours: string;
}

export interface ClientReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  text: string;
  source: string;
  status?: ReviewStatus;
}

export interface AppointmentRequest {
  id: string;
  clientName: string;
  phone: string;
  serviceName: string;
  preferredDay: string;
  preferredTime: string;
  notes: string;
  status: AppointmentRequestStatus;
  createdAt: string;
}

export interface BarberSiteConfig {
  business: BusinessConfig;
  brandImages: BrandImagesConfig;
  heroHighlights: HeroHighlightItem[];
  workingDays: WorkingDaySchedule[];
  faqs: FaqConfigItem[];
  services: MenuItem[];
  combos: ComboPackageItem[];
  tools: BarberToolItem[];
  gallery: ShowcaseItem[];
  beforeAfter: BeforeAfterItem[];
  stylePresets?: BeforeAfterStylePreset[];
  reviews: ClientReview[];
}

/** قائمة الصور المرفوعة محلياً لاستخدامها في الخدمات والمعرض والشعار والبيئة ثلاثية الأبعاد */
export const UPLOADED_PHOTO_ASSETS: { label: string; path: string }[] = [
  {
    label: "واجهة الصالون الخارجية (المدخل والإضاءة الزرقاء)",
    path: "/assets/aistudio/934320095_2211186903132635_2686004913586367958_n_d96e6653.jpg",
  },
  {
    label: "الصالون من الداخل (الكراسي الذهبية والرفوف الرخامية)",
    path: "/assets/aistudio/938067686_1168138162239264_7815526765408240991_n_f0bc63df.jpg",
  },
  {
    label: "أحمد حسن وزبون الصالون أمام الشعار",
    path: "/assets/aistudio/Screenshot_2026-12-02_181716_b7e2d3d8.png",
  },
  {
    label: "تدريج ولحية على كرسي الحلاقة",
    path: "/assets/aistudio/Screenshot_2026-12-02_181800_d934e177.png",
  },
  {
    label: "تشطيب الشعر الكيرلي بالموس والمشط",
    path: "/assets/aistudio/Screenshot_2026-12-02_181639_c9beedfd.png",
  },
  {
    label: "تدريج عصري للشعر الكيرلي",
    path: "/assets/aistudio/Screenshot_2026-12-02_181508_7316973e.png",
  },
  {
    label: "تفاصيل التدريج من الجانبين والخلف",
    path: "/assets/aistudio/Screenshot_2026-12-02_181526_e74549ae.png",
  },
  {
    label: "تجهيز العريس بالبدلة الرسمية",
    path: "/assets/aistudio/Screenshot_2026-12-02_181911_41b594c4.png",
  },
  {
    label: "سيلفي المرآة بجانب عمود الحلاقة",
    path: "/assets/aistudio/Screenshot_2026-12-02_181822_114edf3c.png",
  },
  {
    label: "لقطة ثلاثية مع فريق الصالون",
    path: "/assets/aistudio/Screenshot_2026-12-02_181434_1bf7cc8a.png",
  },
  {
    label: "استقبال الضيوف الكرام في الصالون",
    path: "/assets/aistudio/Screenshot_2026-12-02_181956_681c4333.png",
  },
];

export const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  classic: "قصات كلاسيكية",
  fades: "تدريج وتصفيف حديث",
  beard: "تحديد وعناية باللحية",
  shaves: "حلاقة بالمنشفة الساخنة",
};

export const FAQ_CATEGORY_LABELS: Record<FaqCategoryId, string> = {
  booking: "المواعيد والتواصل",
  grooming: "نصائح العناية",
  policies: "سياسات الصالون",
};

export const HERO_HIGHLIGHT_ICON_LABELS: Record<HeroHighlightIconKey, string> = {
  scissors: "مقص الحلاقة",
  sparkles: "تلميع وعناية",
  star: "نجمة التقييم",
  clock: "ساعة الدوام",
  shield: "التعقيم والثقة",
  mappin: "الموقع",
};

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentRequestStatus, string> = {
  pending: "قيد الانتظار",
  confirmed: "مؤكد",
  completed: "مكتمل",
  cancelled: "ملغي",
};

export const DEFAULT_WORKING_DAYS: WorkingDaySchedule[] = [
  { key: "tue", labelAr: "الثلاثاء", isOpen: true, hours: "10:00 صباحاً – 8:00 مساءً" },
  { key: "wed", labelAr: "الأربعاء", isOpen: true, hours: "10:00 صباحاً – 8:00 مساءً" },
  { key: "thu", labelAr: "الخميس", isOpen: true, hours: "10:00 صباحاً – 8:00 مساءً" },
  { key: "fri", labelAr: "الجمعة", isOpen: true, hours: "10:00 صباحاً – 8:00 مساءً" },
  { key: "sat", labelAr: "السبت", isOpen: true, hours: "10:00 صباحاً – 8:00 مساءً" },
  { key: "sun", labelAr: "الأحد", isOpen: true, hours: "10:00 صباحاً – 8:00 مساءً" },
  { key: "mon", labelAr: "الإثنين", isOpen: false, hours: "مغلق" },
];

export const DEFAULT_COMBOS: ComboPackageItem[] = [
  {
    id: "combo-signature-trim",
    name: "باقة قصة شعر وتحديد لحية وشمع وتمشيط سشوار وتثبيت الشعر",
    badge: "الأكثر طلباً",
    duration: "50 دقيقة",
    includedItems: [
      "قصة شعر وتحديد لحية دقيق",
      "إزالة بالشمع لتنظيف الوجه والأذنين",
      "تمشيط بالسشوار وتثبيت الشعر",
    ],
    regularPriceLbp: "1,800,000 L.L.",
    comboPriceLbp: "1,400,000 L.L.",
    description: "إطلالة متكاملة تجمع القصة وتحديد اللحية والشمع والسشوار والتثبيت بسعر مخفّض.",
  },
  {
    id: "combo-hot-towel-duo",
    name: "باقة القصة والمنشفة الساخنة (البخار) + غسول + سكراب",
    badge: "توفير مميز",
    duration: "60 دقيقة",
    includedItems: [
      "قصة شعر وتدريج احترافي",
      "منشفة ساخنة عطرية (بخار)",
      "غسول منعش وسكراب لتنقية البشرة",
    ],
    regularPriceLbp: "2,400,000 L.L.",
    comboPriceLbp: "1,900,000 L.L.",
    description: "انتعاش وعناية متكاملة تجمع القصة والبخار والغسول والسكراب بسعر باقة مخفّض.",
    featured: true,
  },
  {
    id: "combo-royal-groom",
    name: "الباقة الملكية الكاملة",
    badge: "عناية VIP",
    duration: "75 دقيقة",
    includedItems: [
      "حلاقة شعر ولحية وشمع",
      "عناية بالبشرة بالبخار الساخن",
      "5 أنواع مخصصة للعناية بالبشرة",
    ],
    regularPriceLbp: "2,700,000 L.L.",
    comboPriceLbp: "2,300,000 L.L.",
    description: "تجربة عناية ملكية متكاملة للمناسبات والعرسان بسعر باقة مخفّض داخل صالون أحمد حسن في جدرا.",
  },
];

export const DEFAULT_BEFORE_AFTER: BeforeAfterItem[] = [
  {
    id: "ba-skin-fade",
    category: "fades",
    categoryLabel: "تدريج وتصفيف حديث",
    title: "تحول تدريج ناعم مع تحديد حاد",
    subtitle: "قبل وبعد جلسة تدريج وتصفيف في الصالون",
    beforeImage: "/assets/before-after/fade-before.jpg",
    afterImage: "/assets/before-after/fade-after.jpg",
    styleNote: "تدريج منخفض-متوسط متدرج مع تخفيف الجوانب وتصفيف طبيعي مطفي للأعلى وتحديد دقيق للحية.",
  },
  {
    id: "ba-beard-sculpt",
    category: "beard",
    categoryLabel: "تحديد وعناية باللحية",
    title: "نحت وتحديد اللحية مع قصة مرتبة",
    subtitle: "قبل وبعد جلسة تحديد اللحية والمنشفة الساخنة",
    beforeImage: "/assets/before-after/beard-before.jpg",
    afterImage: "/assets/before-after/beard-after.jpg",
    styleNote: "تحديد متناسق لحدود الخدين والرقبة بالموس مع زيوت ترطيب اللحية وقصة كلاسيكية نظيفة.",
  },
];

export const DEFAULT_STYLE_PRESETS: BeforeAfterStylePreset[] = [
  {
    id: "style-fade",
    shortLabel: "فيد ناعم",
    categoryLabel: "تدريج وتصفيف حديث",
    title: "تحول تدريج ناعم مع تحديد حاد",
    subtitle: "قبل وبعد جلسة تدريج وتصفيف في الصالون",
    styleNote:
      "تدريج منخفض-متوسط متدرج مع تخفيف الجوانب وتصفيف طبيعي مطفي للأعلى وتحديد دقيق للحية.",
    thumb: "/assets/before-after/fade-after.jpg",
    sampleBeforeImage: "/assets/before-after/fade-before.jpg",
    afterImage: "/assets/before-after/fade-after.jpg",
    isRealPair: true,
  },
  {
    id: "style-taper",
    shortLabel: "تيبر كلاسيك",
    categoryLabel: "تدرّج جانبي أنيق",
    title: "تيبر كلاسيك نظيف من الجانبين والخلف",
    subtitle: "إطلالة متوازنة تحافظ على كثافة الشعر وتفاصيل الرقبة",
    styleNote:
      "تدرّج ناعم حول الأذنين ومؤخرة الرقبة مع تشطيب نظيف بالمشط والمقص للحفاظ على مظهر طبيعي أنيق.",
    thumb: "/assets/aistudio/Screenshot_2026-12-02_181526_e74549ae.png",
    afterImage: "/assets/aistudio/Screenshot_2026-12-02_181526_e74549ae.png",
  },
  {
    id: "style-buzz",
    shortLabel: "باز كت",
    categoryLabel: "قصة قصيرة ومحددة",
    title: "باز كت مع تدريج جانبي ولحية حادة",
    subtitle: "ستايل عملي ومرتب يبرز ملامح الوجه بدقة",
    styleNote:
      "تقصير متجانس في الأعلى مع تدريج جانبي دقيق وتحديد خطوط الجبهة واللحية بالموس.",
    thumb: "/assets/aistudio/Screenshot_2026-12-02_181800_d934e177.png",
    afterImage: "/assets/aistudio/Screenshot_2026-12-02_181800_d934e177.png",
  },
  {
    id: "style-crop",
    shortLabel: "كروب عصري",
    categoryLabel: "إطلالة يومية مرتبة",
    title: "كروب عصري بتحديد زوايا ناعم",
    subtitle: "مناسب للإطلالة اليومية السريعة وسهل التصفيف",
    styleNote:
      "قصة عصرية متوسطة القصر مع تخفيف متوازن للجوانب وتصفيف مطفي خفيف بدون لمعان.",
    thumb: "/assets/aistudio/Screenshot_2026-12-02_181716_b7e2d3d8.png",
    afterImage: "/assets/aistudio/Screenshot_2026-12-02_181716_b7e2d3d8.png",
  },
  {
    id: "style-curly",
    shortLabel: "كيرلي متدرج",
    categoryLabel: "تدريج للشعر الكيرلي",
    title: "سكن فيد متدرج مع إبراز كثافة الكيرلي",
    subtitle: "انتقال نظيف على الجوانب مع حجم طبيعي متوازن في الأعلى",
    styleNote:
      "سكن فيد متوسط على الجوانب مع الحفاظ على تموجات الشعر الكيرلي في الأعلى وكريم تثبيت خفيف.",
    thumb: "/assets/aistudio/Screenshot_2026-12-02_181508_7316973e.png",
    afterImage: "/assets/aistudio/Screenshot_2026-12-02_181508_7316973e.png",
  },
  {
    id: "style-beard",
    shortLabel: "تحديد لحية",
    categoryLabel: "تحديد وعناية باللحية",
    title: "نحت وتحديد اللحية مع قصة مرتبة",
    subtitle: "قبل وبعد جلسة تحديد اللحية والمنشفة الساخنة",
    styleNote:
      "تحديد متناسق لحدود الخدين والرقبة بالموس مع زيوت ترطيب اللحية وقصة كلاسيكية نظيفة.",
    thumb: "/assets/before-after/beard-after.jpg",
    sampleBeforeImage: "/assets/before-after/beard-before.jpg",
    afterImage: "/assets/before-after/beard-after.jpg",
    isRealPair: true,
  },
];

export const DEFAULT_HERO_HIGHLIGHTS: HeroHighlightItem[] = [
  {
    id: "hl-haircuts",
    iconKey: "scissors",
    title: "قصات وتدريج احترافي",
    desc: "قصات كلاسيكية وتدريج عصري يبدأ من 500,000 L.L.",
  },
  {
    id: "hl-beard",
    iconKey: "sparkles",
    title: "تحديد اللحية وعناية البشرة",
    desc: "رسم دقيق بالموس وعناية بالبشرة تبدأ من 300,000 L.L.",
  },
  {
    id: "hl-rating",
    iconKey: "star",
    title: "تقييم 5.0★ في جدرا",
    desc: "الثلاثاء – الأحد · 10:00 ص – 8:00 م · مغلق الإثنين",
  },
];

export const DEFAULT_FAQS: FaqConfigItem[] = [
  {
    id: "faq-booking-whatsapp",
    category: "booking",
    categoryLabel: "المواعيد والتواصل",
    question: "كيف يمكنني تحديد موعد أو الاستفسار قبل الحضور إلى الصالون؟",
    answer:
      "أسرع طريقة لتثبيت موعدك هي الضغط على زر «{cta}» للتواصل مباشرة عبر واتساب على الرقم {phone}، مع ذكر الخدمة المطلوبة والوقت المناسب لك لتأكيد الموعد فوراً.",
  },
  {
    id: "faq-walk-ins",
    category: "booking",
    categoryLabel: "المواعيد والتواصل",
    question: "هل يستقبل الصالون الزوار بدون موعد مسبق؟",
    answer:
      "نرحب دائماً بالزوار الكرام حسب الأوقات المتاحة، لكننا ننصح بالتنسيق المسبق عبر واتساب خاصة خلال فترات المساء وعطلة نهاية الأسبوع لتفادي أي انتظار.",
  },
  {
    id: "faq-hours-monday",
    category: "booking",
    categoryLabel: "المواعيد والتواصل",
    question: "ما هي ساعات العمل اليومية وأيام الدوام الأسبوعية؟",
    answer:
      "نستقبلكم {schedule} من الساعة {hours} في {address} ({plusCode}).",
  },
  {
    id: "faq-fade-frequency",
    category: "grooming",
    categoryLabel: "نصائح العناية",
    question: "كل كم أسبوع يُفضّل تجديد قصة التدريج الناعم وتحديد اللحية؟",
    answer:
      "للحفاظ على تدرّج نظيف وخطوط حادة، يُفضّل تجديد التدريج كل أسبوعين إلى ثلاثة أسابيع، بينما يُنصح بتهذيب وتحديد أطراف اللحية كل 7 إلى 10 أيام.",
  },
  {
    id: "faq-pomade-vs-clay",
    category: "grooming",
    categoryLabel: "نصائح العناية",
    question: "ما الفرق بين البوماد وكريم التثبيت المطفي وكيف أختار الأنسب لشعري؟",
    answer:
      "يمنح كريم التثبيت المطفي مظهراً طبيعياً جافاً بدون لمعان مع كثافة ممتازة للشعر المتوسط أو الكيرلي، بينما يناسب البوماد القصات الكلاسيكية المرتبة بلمعان خفيف وثبات مرن طوال اليوم.",
  },
  {
    id: "faq-aftercare-shave",
    category: "grooming",
    categoryLabel: "نصائح العناية",
    question: "كيف أعتني ببشرتي ولحيتي بعد حلاقة المنشفة الساخنة؟",
    answer:
      "بعد الجلسة مباشرةً ننصح بتجنب غسل الوجه بالماء الساخن جداً أو استخدام مستحضرات تحتوي على كحول قوي لمدة 12 ساعة، واستخدام بضع قطرات من زيت اللحية يومياً للحفاظ على نعومة الشعر وترطيب البشرة.",
  },
  {
    id: "faq-hygiene-standards",
    category: "policies",
    categoryLabel: "سياسات الصالون",
    question: "ما هي معايير النظافة والتعقيم المعتمدة داخل الصالون؟",
    answer:
      "نلتزم بتعقيم المقصات والماكينات بمحاليل طبية مخصصة بعد كل زبون، مع استخدام شفرة موس جديدة ومعقمة تُفتح أمام كل عميل، ومناشف نظيفة لكل جلسة.",
  },
  {
    id: "faq-pricing-delay",
    category: "policies",
    categoryLabel: "سياسات الصالون",
    question: "ما هي آلية التسعير وماذا أفعل في حال التأخر عن الموعد؟",
    answer:
      "جميع أسعار خدماتنا واضحة وثابتة بالليرة اللبنانية فقط (L.L.). وفي حال طرأ تأخير لأكثر من 10 دقائق عن الموعد المتفق عليه، يرجى إعلامنا عبر واتساب لنرتّب لك الوقت الأنسب دون إرباك باقي المواعيد.",
  },
  {
    id: "faq-kids-groom",
    category: "policies",
    categoryLabel: "سياسات الصالون",
    question: "هل تتوفر خدمة لحلاقة الأطفال وتجهيز العرسان والمناسبات؟",
    answer:
      "نعم، تتوفر خدمة حلاقة الأطفال (500,000 L.L.) بأسلوب هادئ ومريح، كما نقدم الباقة الملكية الكاملة بسعر باقة مخفّض (2,300,000 L.L. بدلاً من 2,700,000 L.L.) وتشمل حلاقة شعر ولحية وشمع وعناية بالبشرة بالبخار و5 أنواع للعناية بالبشرة.",
  },
];

/**
 * الإعدادات الافتراضية الكاملة للموقع
 */
export const DEFAULT_BARBER_CONFIG: BarberSiteConfig = {
  business: {
    name: "صالون أحمد حسن للحلاقة",
    brandEn: "Ahmad Hassan Barber",
    handle: "@barber_ahmad_hassan",
    instagramUrl: "https://www.instagram.com/barber_ahmad_hassan/",
    instagramPostsCount: "31+",
    tagline: "💈 تصفيف الشعر بأعلى دقة 💈",
    locationLabel: "جدرا، جبل لبنان",
    addressFull: "جدرا، قضاء الشوف، جبل لبنان",
    plusCode: "JCH2+43، جدرا",
    hours: "10:00 صباحاً – 8:00 مساءً",
    hoursStatusText: "من الثلاثاء إلى الأحد · مغلق يوم الإثنين",
    isOpen: true,
    phoneDisplay: "+961 70 517 872",
    phoneShort: "70 517 872",
    whatsappNumber: "96170517872",
    ctaLabel: "تواصل معنا",
    bookingMessageTemplate: "مرحباً صالون أحمد حسن! أود التواصل معكم للاستفسار أو تحديد موعد.",
    serviceBookingTemplate: "مرحباً صالون أحمد حسن! أود التواصل معكم بخصوص خدمة: {service} ({price}).",
    directionsUrl: "https://maps.app.goo.gl/WPtLEFoEEGkLBtwC7",
    mapEmbedUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1660!2d35.4030927!3d33.6279679!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x151ee5abcbb7a987%3A0x7156726e0c60a9ca!2sAhmad%20Hassan%20Barber!5e0!3m2!1sar!2slb!4v1733340000000!5m2!1sar!2slb",
    rating: "5.0",
    reviewCount: 13,
    announcementEnabled: false,
    announcementText: "",
    announcementTone: "closed",
  },

  brandImages: {
    logo: "/assets/aistudio/Screenshot_2026-12-02_181716_b7e2d3d8.png",
    heroFeatured: "/assets/aistudio/Screenshot_2026-12-02_181716_b7e2d3d8.png",
    storefrontExterior:
      "/assets/aistudio/934320095_2211186903132635_2686004913586367958_n_d96e6653.jpg",
    salonInterior:
      "/assets/aistudio/938067686_1168138162239264_7815526765408240991_n_f0bc63df.jpg",
  },

  heroHighlights: DEFAULT_HERO_HIGHLIGHTS,
  workingDays: DEFAULT_WORKING_DAYS,
  faqs: DEFAULT_FAQS,
  combos: DEFAULT_COMBOS,
  beforeAfter: DEFAULT_BEFORE_AFTER,
  stylePresets: DEFAULT_STYLE_PRESETS,

  services: [
    {
      id: "classic-cut",
      category: "classic",
      categoryLabel: "قصات كلاسيكية",
      name: "قصة شعر كلاسيكية مميزة",
      duration: "30 دقيقة",
      priceMode: "fixed",
      priceLbp: "900,000 L.L.",
      consultationLabel: "حسب الاستشارة",
      description:
        "قص دقيق بالمقص والماكينة يتناسب مع شكل الرأس والوجه، يشمل تنظيف الرقبة وغسيل الشعر وتحديد اللحية.",
      featuredImage: "/assets/aistudio/Screenshot_2026-12-02_181639_c9beedfd.png",
    },
    {
      id: "junior-cut",
      category: "classic",
      categoryLabel: "قصات كلاسيكية",
      name: "حلاقة أطفال",
      duration: "25 دقيقة",
      priceMode: "fixed",
      priceLbp: "500,000 L.L.",
      consultationLabel: "حسب الاستشارة",
      description:
        "قصة شعر عصرية متقنة ومريحة للصغار مع لمسة تصفيف خفيفة ومرتبة.",
    },
    {
      id: "modern-fade",
      category: "fades",
      categoryLabel: "تدريج وتصفيف حديث",
      name: "تدريج احترافي للشعر",
      duration: "35 دقيقة",
      priceMode: "fixed",
      priceLbp: "500,000 L.L.",
      consultationLabel: "حسب الاستشارة",
      description:
        "تدريج ناعم ومتصل يدوياً (منخفض / متوسط / عالٍ) مع تحديد دقيق للجبهة والزوايا وتصفيف عصري.",
      featuredImage: "/assets/aistudio/Screenshot_2026-12-02_181508_7316973e.png",
    },
    {
      id: "hair-styling",
      category: "fades",
      categoryLabel: "تدريج وتصفيف حديث",
      name: "غسيل شعر وسشوار وتصفيف",
      duration: "20 دقيقة",
      priceMode: "fixed",
      priceLbp: "300,000 L.L.",
      consultationLabel: "حسب الاستشارة",
      description:
        "غسيل منعش، تجفيف وتشكيل بالسشوار، وتثبيت طبيعي باستخدام أجود أنواع الشمع والواكس.",
    },
    {
      id: "protein-cut",
      category: "fades",
      categoryLabel: "تدريج وتصفيف حديث",
      name: "قصة شعر مع معالجة بروتين (ابتداءً من)",
      duration: "60 دقيقة",
      priceMode: "fixed",
      priceLbp: "2,700,000+ L.L.",
      consultationLabel: "حسب الاستشارة / اسأل الحلاق",
      description:
        "قصة شعر كاملة مع جلسة بروتين مغذية ابتداءً من 2,700,000 L.L. لتنعيم الشعر والتخلص من التجعد لفترة طويلة.",
    },
    {
      id: "beard-sculpt",
      category: "beard",
      categoryLabel: "تحديد وعناية باللحية",
      name: "تحديد وتهذيب اللحية",
      duration: "20 دقيقة",
      priceMode: "fixed",
      priceLbp: "300,000 L.L.",
      consultationLabel: "حسب الاستشارة",
      description:
        "تحديد متناسق لحدود الخدين والرقبة بالموس مع ترطيب اللحية بالزيوت المغذية.",
    },
    {
      id: "beard-wax",
      category: "beard",
      categoryLabel: "تحديد وعناية باللحية",
      name: "باقة قصة شعر وتحديد لحية وشمع وتمشيط سشوار وتثبيت الشعر",
      duration: "45 دقيقة",
      priceMode: "fixed",
      priceLbp: "1,400,000 L.L.",
      consultationLabel: "حسب الاستشارة",
      description:
        "قصة شعر أو تدريج متكامل مع تحديد اللحية بالموس، شمع، تمشيط بالسشوار وتثبيت الشعر.",
    },
    {
      id: "hot-towel-shave",
      category: "shaves",
      categoryLabel: "حلاقة وعناية بالبشرة",
      name: "حلاقة شعر ولحية وماسك غسول",
      duration: "35 دقيقة",
      priceMode: "fixed",
      priceLbp: "1,000,000 L.L.",
      consultationLabel: "حسب الاستشارة",
      description:
        "حلاقة شعر ولحية كاملة مع ماسك وغسول منعش لتنظيف البشرة وتهدئتها بعد الحلاقة.",
      featuredImage: "/assets/aistudio/Screenshot_2026-12-02_181800_d934e177.png",
    },
    {
      id: "vip-full-ritual",
      category: "shaves",
      categoryLabel: "حلاقة وعناية بالبشرة",
      name: "جلسة العناية الملكية الكاملة",
      duration: "75 دقيقة",
      priceMode: "fixed",
      priceLbp: "2,700,000 L.L.",
      consultationLabel: "حسب الاستشارة",
      description:
        "حلاقة شعر ولحية وشمع، مع العناية بالبشرة بالبخار و5 أنواع مخصصة للعناية بالبشرة.",
    },
  ],

  tools: [
    {
      id: "tool-clippers",
      iconKey: "clippers",
      title: "ماكينات التدريج الاحترافية",
      subtitle: "ماكينات وتدريج دقيق",
      description:
        "ماكينات دقيقة عالية السرعة للتدريج المتدرج الناعم دون تهييج للبشرة.",
      specLabel: "تعقيم بعد كل زبون",
    },
    {
      id: "tool-shears",
      iconKey: "shears",
      title: "مقصات الفولاذ الياباني",
      subtitle: "مقصات قص احترافية",
      description:
        "مقصات حادة مصممة للقص اليدوي وتخفيف الكثافة بدقة تحافظ على شكل الشعر الطبيعي.",
      specLabel: "قص يدوي متوازن",
    },
    {
      id: "tool-razor",
      iconKey: "razor",
      title: "الموس التقليدي وشفرات التحديد",
      subtitle: "موس تحديد تقليدي",
      description:
        "شفرات فردية معقمة لكل جلسة لتحديد زوايا اللحية والرقبة وحلاقة المنشفة الساخنة.",
      specLabel: "شفرة جديدة لكل عميل",
    },
    {
      id: "tool-styling",
      iconKey: "styling",
      title: "منتجات التصفيف والتثبيت الفاخر",
      subtitle: "كريمات وتصفيف فاخر",
      description:
        "كريمات تثبيت فاخرة بمظهر طبيعي أو مطفي، أمشاط كربون وسشوار احترافي لثبات يدوم طوال اليوم.",
      specLabel: "مظهر طبيعي وثبات عالي",
    },
  ],

  gallery: [
    {
      id: "ig-studio-banner",
      image: "/assets/aistudio/Screenshot_2026-12-02_181716_b7e2d3d8.png",
      title: "أحمد حسن وزبون الصالون أمام شعار الاستوديو",
      category: "صالون جدرا",
      filterCategory: "salon",
      caption: "إطلالة متقنة وقصة نظيفة أمام الشعار الرسمي لصالون أحمد حسن للحلاقة في جدرا.",
      styleNote: "قصة مرتبة مع تحديد ناعم للزوايا وتصفيف خفيف مناسب للإطلالة اليومية.",
      instagramUrl: "https://www.instagram.com/barber_ahmad_hassan/",
    },
    {
      id: "ig-chair-fade-beard",
      image: "/assets/aistudio/Screenshot_2026-12-02_181800_d934e177.png",
      title: "تدريج حديث وتحديد لحية حاد",
      category: "تدريج ولحية",
      filterCategory: "beard",
      caption: "نتيجة مباشرة على كرسي الحلاقة: تدريج ناعم وتحديد دقيق للحية.",
      styleNote: "تدريج جانبي ناعم مع رسم حاد لخط اللحية بالموس وترطيب بالزيت.",
      instagramUrl: "https://www.instagram.com/barber_ahmad_hassan/",
    },
    {
      id: "ig-curly-skin-fade",
      image: "/assets/aistudio/Screenshot_2026-12-02_181508_7316973e.png",
      title: "تدريج عصري للشعر الكيرلي",
      category: "تدريج احترافي",
      filterCategory: "fades",
      caption: "انتقال متدرّج نظيف على الجوانب مع الحفاظ على كثافة الشعر الكيرلي في الأعلى.",
      styleNote: "سكن فيد متوسط مع ترك حجم الكيرلي في الأعلى واستخدام كريم مطفي خفيف.",
      instagramUrl: "https://www.instagram.com/barber_ahmad_hassan/",
    },
    {
      id: "ig-dual-angle-fade",
      image: "/assets/aistudio/Screenshot_2026-12-02_181526_e74549ae.png",
      title: "تفاصيل التدريج من الجانبين والخلف",
      category: "دقة التدريج",
      filterCategory: "fades",
      caption: "تناسق كامل للتدريج الخلفي والجانبي مع تنظيف دقيق لحدود الرقبة.",
      styleNote: "تدريج دائري متصل من الخلف والجانبين مع تشطيب نظيف لأسفل الرقبة.",
      instagramUrl: "https://www.instagram.com/barber_ahmad_hassan/",
    },
    {
      id: "ig-razor-neckline",
      image: "/assets/aistudio/Screenshot_2026-12-02_181639_c9beedfd.png",
      title: "تحديد الزوايا بالموس والمشط",
      category: "تصفيف الشعر",
      filterCategory: "shaves",
      caption: "عمل يدوي دقيق بالمشط والموس لتشطيب أطراف الشعر الكيرلي داخل الصالون.",
      styleNote: "تشطيب يدوي بالمشط والموس لإبراز التفاصيل الدقيقة حول الأذن والرقبة.",
      instagramUrl: "https://www.instagram.com/barber_ahmad_hassan/",
    },
    {
      id: "ig-groom-suit",
      image: "/assets/aistudio/Screenshot_2026-12-02_181911_41b594c4.png",
      title: "تجهيز العرسان والمناسبات الخاصة",
      category: "تجهيز العرسان",
      filterCategory: "shaves",
      caption: "إطلالة عريس متكاملة بالبدلة الرسمية مع قصة شعر نظيفة ولحية محددة.",
      styleNote: "الباقة الملكية الكاملة للمناسبات: تدريج، تحديد لحية، ومنشفة ساخنة عطرية.",
      instagramUrl: "https://www.instagram.com/barber_ahmad_hassan/",
    },
    {
      id: "ig-barber-pole-selfie",
      image: "/assets/aistudio/Screenshot_2026-12-02_181822_114edf3c.png",
      title: "إطلالة متجددة من كرسي الصالون",
      category: "قصة وتصفيف",
      filterCategory: "classic",
      caption: "لقطة طبيعية بعد الانتهاء من القصة والتصفيف أمام مرآة الصالون.",
      styleNote: "قصة كلاسيكية متوازنة مع تسريحة طبيعية ثابتة طوال اليوم.",
      instagramUrl: "https://www.instagram.com/barber_ahmad_hassan/",
    },
    {
      id: "ig-trio-selfie",
      image: "/assets/aistudio/Screenshot_2026-12-02_181434_1bf7cc8a.png",
      title: "لقطة شبابية مع فريق الصالون",
      category: "أجواء الصالون",
      filterCategory: "salon",
      caption: "أجواء ودّية واهتمام بأدق تفاصيل تصفيف الشعر للجميع في جدرا.",
      styleNote: "استشارة سريعة داخل الصالون لاختيار القصة والتدريج الأنسب لملامح الوجه.",
      instagramUrl: "https://www.instagram.com/barber_ahmad_hassan/",
    },
    {
      id: "ig-elder-guest",
      image: "/assets/aistudio/Screenshot_2026-12-02_181956_681c4333.png",
      title: "استقبال جميع الأعمار بكل ترحيب",
      category: "حلاقة كلاسيكية",
      filterCategory: "classic",
      caption: "خدمة راقية وابتسامة دائمة لجميع ضيوف صالون أحمد حسن في جبل لبنان.",
      styleNote: "قصة شعر كلاسيكية مريحة بالمقص مع عناية هادئة بتفاصيل اللحية.",
      instagramUrl: "https://www.instagram.com/barber_ahmad_hassan/",
    },
  ],

  reviews: [
    {
      id: "gmap-omar-hassan",
      author: "Omar Hassan",
      rating: 5,
      date: "منذ سنتين",
      text: "Perfect barber shop (ahmad hassan)",
      source: "تقييم جوجل · صورتان",
      status: "approved",
    },
    {
      id: "gmap-rayess-hussein",
      author: "Rayess Hussein",
      rating: 5,
      date: "منذ سنتين",
      text: "Ahmad hassan is my favourite barber 👑♥️",
      source: "تقييم جوجل · صورة",
      status: "approved",
    },
    {
      id: "gmap-mhmad-mhna",
      author: "Mhmad Mhna",
      rating: 5,
      date: "منذ شهر",
      text: "👌❤️",
      source: "تقييم جوجل",
      status: "approved",
    },
    {
      id: "gmap-mostafa-hassan",
      author: "Mostafa Hassan",
      rating: 5,
      date: "منذ سنتين",
      text: "أفضل صالون مع أفضل حلاق. شكراً لك أحمد حسن.",
      source: "تقييم جوجل",
      status: "approved",
    },
    {
      id: "gmap-hadi-hassan",
      author: "Hadi Hassan",
      rating: 5,
      date: "منذ 7 أشهر",
      text: "أفضل حلاق ❤️❤️",
      source: "تقييم جوجل",
      status: "approved",
    },
    {
      id: "gmap-iphonji-saida",
      author: "Iphonji Saida",
      rating: 5,
      date: "منذ سنة",
      text: "أنت معلم بحق ❤️",
      source: "تقييم جوجل",
      status: "approved",
    },
    {
      id: "gmap-khalil-bibo",
      author: "Khalil Bibo",
      rating: 5,
      date: "منذ سنتين",
      text: "The best in the world",
      source: "تقييم جوجل",
      status: "approved",
    },
    {
      id: "gmap-abo-ali",
      author: "Abo Ali",
      rating: 5,
      date: "منذ سنتين",
      text: "أفضل حلاق",
      source: "تقييم جوجل",
      status: "approved",
    },
    {
      id: "gmap-mohamad",
      author: "MOHAMAD",
      rating: 5,
      date: "منذ سنة",
      text: "You're an artist, my love",
      source: "تقييم جوجل",
      status: "approved",
    },
    {
      id: "gmap-khaled-hassan",
      author: "Khaled Hassan",
      rating: 5,
      date: "تقييم جوجل",
      text: "Skilled barber",
      source: "خرائط جوجل",
      status: "approved",
    },
    {
      id: "gmap-hamad-hassan",
      author: "Hamad Hassan",
      rating: 5,
      date: "منذ سنتين",
      text: "More than wonderful and excellent service",
      source: "تقييم جوجل",
      status: "approved",
    },
    {
      id: "gmap-chance-app",
      author: "Chance App",
      rating: 5,
      date: "تقييم جوجل",
      text: "My favorite barber",
      source: "خرائط جوجل",
      status: "approved",
    },
  ],
};

/** دالة مساعدة لتنسيق السعر بالليرة اللبنانية بفواصل الآلاف ولاحقة L.L. */
export function formatLbpPrice(raw: string): string {
  const cleaned = (raw || "").trim();
  const hasPlus = cleaned.includes("+");
  const digits = cleaned.replace(/[^0-9]/g, "");
  if (!digits) return "";
  const formatted = Number(digits).toLocaleString("en-US");
  return `${formatted}${hasPlus ? "+" : ""} L.L.`;
}

/** استخراج الرقم المنسق للتحرير السلس في لوحة الإدارة */
export function extractLbpEditableValue(priceLbp: string): string {
  const cleaned = (priceLbp || "").trim();
  const hasPlus = cleaned.includes("+");
  const digits = cleaned.replace(/[^0-9]/g, "");
  if (!digits) return hasPlus ? "+" : "";
  return `${Number(digits).toLocaleString("en-US")}${hasPlus ? "+" : ""}`;
}

/** دالة مساعدة لتنسيق السعر الظاهر بالليرة اللبنانية فقط أو حسب الاستشارة */
export function getServicePriceDisplay(item: MenuItem): {
  primary: string;
  secondary?: string;
  isConsultation: boolean;
} {
  if (item.priceMode === "consultation") {
    return {
      primary: item.consultationLabel || "حسب الاستشارة / اسأل الحلاق",
      isConsultation: true,
    };
  }
  const formatted = formatLbpPrice(item.priceLbp) || item.priceLbp || "0 L.L.";
  return {
    primary: formatted,
    isConsultation: false,
  };
}

/** تنسيق ملخص أيام العمل والعطل للعرض السريع في الواجهة */
export function formatWorkingDaysSummary(workingDays?: WorkingDaySchedule[]): string {
  const days =
    Array.isArray(workingDays) && workingDays.length > 0
      ? workingDays
      : DEFAULT_WORKING_DAYS;
  const closedDays = days.filter((d) => !d.isOpen);
  const openDays = days.filter((d) => d.isOpen);

  if (openDays.length === 0) return "مغلق حالياً جميع أيام الأسبوع";
  if (closedDays.length === 0) return "مفتوح طوال أيام الأسبوع";
  if (closedDays.length === 1) return `مغلق يوم ${closedDays[0].labelAr}`;
  return `مغلق: ${closedDays.map((d) => d.labelAr).join("، ")}`;
}

/** حساب حالة الدوام الفعلية ديناميكياً حسب جدول أيام العمل بتوقيت لبنان */
export function getSalonOpenStatus(
  business: BusinessConfig,
  workingDays?: WorkingDaySchedule[]
): {
  isOpenToday: boolean;
  isMondayClosed: boolean;
  statusLabel: string;
  todayHours?: string;
} {
  let todayKey: WorkingDayKey = "tue";
  try {
    const weekday = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Beirut",
      weekday: "short",
    })
      .format(new Date())
      .toLowerCase()
      .slice(0, 3);
    if (
      weekday === "mon" ||
      weekday === "tue" ||
      weekday === "wed" ||
      weekday === "thu" ||
      weekday === "fri" ||
      weekday === "sat" ||
      weekday === "sun"
    ) {
      todayKey = weekday;
    }
  } catch {
    const map: WorkingDayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
    todayKey = map[new Date().getDay()] || "tue";
  }

  const schedule =
    Array.isArray(workingDays) && workingDays.length > 0
      ? workingDays
      : DEFAULT_WORKING_DAYS;
  const todayEntry = schedule.find((d) => d.key === todayKey);

  if (todayEntry && !todayEntry.isOpen) {
    return {
      isOpenToday: false,
      isMondayClosed: todayKey === "mon",
      statusLabel: `مغلق اليوم (عطلة ${todayEntry.labelAr})`,
      todayHours: "مغلق",
    };
  }

  return {
    isOpenToday: business.isOpen,
    isMondayClosed: false,
    statusLabel: business.isOpen ? "مفتوح الآن" : "مغلق حالياً",
    todayHours: todayEntry?.hours || business.hours,
  };
}

/** دالة مساعدة لتوليد رابط واتساب مع رقم الصالون والرسالة المعبأة مسبقاً */
export function buildWhatsAppUrl(business: BusinessConfig, message?: string): string {
  const cleanPhone = business.whatsappNumber.replace(/[^0-9]/g, "") || "96170517872";
  const text = message || business.bookingMessageTemplate;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}

/** دالة مساعدة لتوليد رسالة واتساب خاصة بخدمة معينة */
export function buildServiceWhatsAppUrl(business: BusinessConfig, item: MenuItem): string {
  const priceInfo = getServicePriceDisplay(item);
  const priceText = priceInfo.secondary
    ? `${priceInfo.primary} / ${priceInfo.secondary}`
    : priceInfo.primary;
  const template =
    business.serviceBookingTemplate ||
    "مرحباً صالون أحمد حسن! أود التواصل معكم بخصوص خدمة: {service} ({price}).";
  const message = template
    .replace("{service}", item.name)
    .replace("{price}", priceText);
  return buildWhatsAppUrl(business, message);
}

/** استخراج القيمة الرقمية من نص السعر بالليرة اللبنانية لحساب مجموع الباقة */
export function parseLbpNumber(raw: string): number {
  const digits = (raw || "").replace(/[^0-9]/g, "");
  return digits ? Number(digits) : 0;
}

/** توليد رابط واتساب لتسعيرة باقة مخصصة اختارها العميل */
export function buildBundleWhatsAppUrl(
  business: BusinessConfig,
  selectedLabels: { name: string; price: string }[],
  totalLbp: number,
  hasPlus: boolean,
  preferredNote?: string
): string {
  const lines = selectedLabels.map((item, idx) => `${idx + 1}. ${item.name} (${item.price})`);
  const totalFormatted = `${totalLbp.toLocaleString("en-US")}${hasPlus ? "+" : ""} L.L.`;
  const noteBlock = preferredNote?.trim() ? `\nملاحظة إضافية: ${preferredNote.trim()}` : "";
  const message =
    `مرحباً ${business.name}!\nأود الاستفسار أو تثبيت موعد للباقة المختارة التالية:\n` +
    `${lines.join("\n")}\n` +
    `المجموع التقديري: ${totalFormatted}${noteBlock}`;
  return buildWhatsAppUrl(business, message);
}

/** توليد رابط واتساب لإرسال ملاحظة ستايل من المعرض أو مقارنة قبل/بعد */
export function buildStyleNoteWhatsAppUrl(
  business: BusinessConfig,
  lookTitle: string,
  styleNote?: string
): string {
  const details = styleNote?.trim()
    ? `\nملاحظة الستايل: ${styleNote.trim()}`
    : "";
  const message =
    `مرحباً ${business.name}! أعجبتني إطلالة "${lookTitle}" في المعرض وأود طلب نفس الأسلوب عند زيارتي القادمة.${details}`;
  return buildWhatsAppUrl(business, message);
}

/** تطبيع رقم الهاتف اللبناني لروابط واتساب (يدعم الأرقام المحلية مثل 70 517 872 أو 03 123 456) */
export function normalizeLebaneseWhatsAppPhone(raw: string): string {
  let digits = (raw || "").replace(/[^0-9]/g, "");
  if (!digits) return "";
  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }
  if (digits.startsWith("961")) {
    return digits;
  }
  if (digits.startsWith("0") && digits.length >= 8 && digits.length <= 9) {
    return `961${digits.slice(1)}`;
  }
  if (digits.length === 7 || digits.length === 8) {
    return `961${digits}`;
  }
  return digits;
}

/** توليد رابط واتساب للرد السريع على طلب موعد أو تأكيده أو اقتراح وقت بديل */
export function buildAppointmentReplyWhatsAppUrl(
  business: BusinessConfig,
  appt: AppointmentRequest,
  tone: "confirm" | "reschedule" = "confirm"
): string {
  const normalizedPhone = normalizeLebaneseWhatsAppPhone(appt.phone);
  if (!normalizedPhone) return "";
  const servicePart = appt.serviceName?.trim() ? ` لخدمة «${appt.serviceName.trim()}»` : "";
  const dayPart = appt.preferredDay?.trim() ? ` يوم ${appt.preferredDay.trim()}` : "";
  const timePart = appt.preferredTime?.trim() ? ` الساعة ${appt.preferredTime.trim()}` : "";
  const message =
    tone === "reschedule"
      ? `مرحباً ${appt.clientName}، شكراً لتواصلك مع ${business.name}${servicePart}. بخصوص موعدك المطلوب${dayPart}${timePart}، نرجو التنسيق لاختيار وقت مناسب آخر.`
      : `مرحباً ${appt.clientName}، نؤكد لك موعدك في ${business.name}${servicePart}${dayPart}${timePart}. أهلاً وسهلاً بك في ${business.locationLabel}!`;
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}

/** توليد رابط واتساب لمشاركة الصالون ودعوة صديق */
export function buildFriendReferralWhatsAppUrl(
  business: BusinessConfig,
  siteUrl?: string
): string {
  const resolvedUrl =
    siteUrl?.trim() ||
    (typeof window !== "undefined" ? window.location.origin : "");
  const lines = [
    `أنصحك بتجربة ${business.name} في ${business.locationLabel}! 💈✨`,
    "قصات دقيقة، تدريج احترافي، تعقيم تام، وتقييم 5.0 على خرائط جوجل.",
  ];
  if (resolvedUrl) lines.push(`الموقع الإلكتروني والأسعار: ${resolvedUrl}`);
  if (business.phoneDisplay) lines.push(`للحجز والاستفسار: ${business.phoneDisplay}`);
  if (business.directionsUrl) lines.push(`الموقع على خرائط جوجل: ${business.directionsUrl}`);
  return `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`;
}

/** التحقق من أمان الروابط الخارجية وحظر بروتوكولات javascript: أو data: */
export function sanitizeExternalUrl(url: string, fallback = "#"): string {
  const trimmed = (url || "").trim();
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return trimmed;
    }
  } catch {
    // Reject relative or invalid URLs
  }
  return fallback;
}

/** التحقق من أمان مسارات الصور المحلية (/assets/) أو الروابط الآمنة */
export function sanitizeImageSrc(src: string): string {
  const trimmed = (src || "").trim();
  if (!trimmed) return "/assets/aistudio/Screenshot_2026-12-02_181716_b7e2d3d8.png";
  if (trimmed.startsWith("/assets/")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return trimmed;
    }
  } catch {
    // Reject unsafe URIs
  }
  return "/assets/aistudio/Screenshot_2026-12-02_181716_b7e2d3d8.png";
}

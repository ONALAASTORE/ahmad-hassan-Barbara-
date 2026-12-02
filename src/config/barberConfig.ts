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
  caption: string;
  instagramUrl: string;
}

export interface ClientReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  text: string;
  source: string;
}

export interface BarberSiteConfig {
  business: BusinessConfig;
  brandImages: BrandImagesConfig;
  services: MenuItem[];
  tools: BarberToolItem[];
  gallery: ShowcaseItem[];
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
    label: "تدريج Skin Fade للشعر الكيرلي",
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
    directionsUrl: "https://maps.google.com/?q=JCH2%2B43,+Jadra,+Mount+Lebanon,+Lebanon",
    mapEmbedUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3319.497554988463!2d35.43781747683935!3d33.624765373322194!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x151ee189b88265b5%3A0x67396a56e07ccba2!2sJadra%20Beach!5e0!3m2!1sen!2slb!4v1703000000000!5m2!1sen!2slb",
    rating: "5.0",
    reviewCount: 13,
  },

  brandImages: {
    logo: "/assets/aistudio/Screenshot_2026-12-02_181716_b7e2d3d8.png",
    heroFeatured: "/assets/aistudio/Screenshot_2026-12-02_181716_b7e2d3d8.png",
    storefrontExterior:
      "/assets/aistudio/934320095_2211186903132635_2686004913586367958_n_d96e6653.jpg",
    salonInterior:
      "/assets/aistudio/938067686_1168138162239264_7815526765408240991_n_f0bc63df.jpg",
  },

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
      priceLbp: "540,000 L.L.",
      consultationLabel: "حسب الاستشارة",
      description:
        "قصة شعر عصرية متقنة ومريحة للصغار مع لمسة تصفيف خفيفة ومرتبة.",
    },
    {
      id: "modern-fade",
      category: "fades",
      categoryLabel: "تدريج وتصفيف حديث",
      name: "تدريج احترافي (Fade & Taper)",
      duration: "35 دقيقة",
      priceMode: "fixed",
      priceLbp: "630,000 L.L.",
      consultationLabel: "حسب الاستشارة",
      description:
        "تدريج ناعم ومتصل يدوياً (Low / Mid / High Fade) مع تحديد دقيق للجبهة والزوايا وتصفيف عصري.",
      featuredImage: "/assets/aistudio/Screenshot_2026-12-02_181508_7316973e.png",
    },
    {
      id: "hair-styling",
      category: "fades",
      categoryLabel: "تدريج وتصفيف حديث",
      name: "غسيل شعر وسشوار وتصفيف",
      duration: "20 دقيقة",
      priceMode: "fixed",
      priceLbp: "450,000 L.L.",
      consultationLabel: "حسب الاستشارة",
      description:
        "غسيل منعش، تجفيف وتشكيل بالسشوار، وتثبيت طبيعي باستخدام أجود أنواع الشمع والواكس.",
    },
    {
      id: "protein-cut",
      category: "fades",
      categoryLabel: "تدريج وتصفيف حديث",
      name: "قصة شعر مع معالجة بروتين",
      duration: "60 دقيقة",
      priceMode: "fixed",
      priceLbp: "2,700,000+ L.L.",
      consultationLabel: "حسب الاستشارة / اسأل الحلاق",
      description:
        "قصة شعر كاملة مع جلسة بروتين مغذية لتنعيم الشعر والتخلص من التجعد لفترة طويلة.",
    },
    {
      id: "beard-sculpt",
      category: "beard",
      categoryLabel: "تحديد وعناية باللحية",
      name: "تحديد وتهذيب اللحية",
      duration: "20 دقيقة",
      priceMode: "fixed",
      priceLbp: "360,000 L.L.",
      consultationLabel: "حسب الاستشارة",
      description:
        "تحديد متناسق لحدود الخدين والرقبة بالموس مع ترطيب اللحية بالزيوت المغذية.",
    },
    {
      id: "beard-wax",
      category: "beard",
      categoryLabel: "تحديد وعناية باللحية",
      name: "باقة قصة شعر وتحديد لحية",
      duration: "45 دقيقة",
      priceMode: "fixed",
      priceLbp: "1,620,000 L.L.",
      consultationLabel: "حسب الاستشارة",
      description:
        "قصة شعر أو تدريج متكامل مع تهذيب ورسم اللحية بالموس ولمسة تصفيف نهائية.",
    },
    {
      id: "hot-towel-shave",
      category: "shaves",
      categoryLabel: "حلاقة بالمنشفة الساخنة",
      name: "حلاقة تقليدية بالمنشفة الساخنة",
      duration: "30 دقيقة",
      priceMode: "fixed",
      priceLbp: "1,080,000 L.L.",
      consultationLabel: "حسب الاستشارة",
      description:
        "منشفة ساخنة عطرية لفتح المسام، رغوة غنية، حلاقة ناعمة بالموس، وبلسم مهدئ للبشرة.",
      featuredImage: "/assets/aistudio/Screenshot_2026-12-02_181800_d934e177.png",
    },
    {
      id: "vip-full-ritual",
      category: "shaves",
      categoryLabel: "حلاقة بالمنشفة الساخنة",
      name: "جلسة العناية الكاملة VIP",
      duration: "60 دقيقة",
      priceMode: "fixed",
      priceLbp: "2,250,000 L.L.",
      consultationLabel: "حسب الاستشارة",
      description:
        "قص شعر وتدريج، حلاقة بالمنشفة الساخنة، تنظيف بخاري للبشرة، ومساج مريح للرأس.",
    },
  ],

  tools: [
    {
      id: "tool-clippers",
      iconKey: "clippers",
      title: "ماكينات التدريج الاحترافية",
      subtitle: "Clippers & Trimmers",
      description:
        "ماكينات دقيقة عالية السرعة للتدريج المتدرج (Zero & Skin Fade) دون تهييج للبشرة.",
      specLabel: "تعقيم بعد كل زبون",
    },
    {
      id: "tool-shears",
      iconKey: "shears",
      title: "مقصات الفولاذ الياباني",
      subtitle: "Precision Shears",
      description:
        "مقصات حادة مصممة للقص اليدوي وتخفيف الكثافة بدقة تحافظ على شكل الشعر الطبيعي.",
      specLabel: "قص يدوي متوازن",
    },
    {
      id: "tool-razor",
      iconKey: "razor",
      title: "الموس التقليدي وشفرات التحديد",
      subtitle: "Straight Razor",
      description:
        "شفرات فردية معقمة لكل جلسة لتحديد زوايا اللحية والرقبة وحلاقة المنشفة الساخنة.",
      specLabel: "شفرة جديدة لكل عميل",
    },
    {
      id: "tool-styling",
      iconKey: "styling",
      title: "منتجات التصفيف والـ Pomade & Clay",
      subtitle: "Pomade, Clay & Styling",
      description:
        "بوماد فاخر، كلاي مطفي (Matte Clay)، أمشاط كربون وسشوار احترافي لتثبيت طبيعي يدوم طوال اليوم.",
      specLabel: "مظهر طبيعي وثبات عالي",
    },
  ],

  gallery: [
    {
      id: "ig-studio-banner",
      image: "/assets/aistudio/Screenshot_2026-12-02_181716_b7e2d3d8.png",
      title: "أحمد حسن وزبون الصالون أمام شعار الاستوديو",
      category: "صالون جدرا",
      caption: "إطلالة متقنة وقصة نظيفة أمام الشعار الرسمي لصالون أحمد حسن للحلاقة في جدرا.",
      instagramUrl: "https://www.instagram.com/barber_ahmad_hassan/",
    },
    {
      id: "ig-chair-fade-beard",
      image: "/assets/aistudio/Screenshot_2026-12-02_181800_d934e177.png",
      title: "تدريج حديث وتحديد لحية حاد",
      category: "تدريج ولحية",
      caption: "نتيجة مباشرة على كرسي الحلاقة: تدريج ناعم وتحديد دقيق للحية.",
      instagramUrl: "https://www.instagram.com/barber_ahmad_hassan/",
    },
    {
      id: "ig-curly-skin-fade",
      image: "/assets/aistudio/Screenshot_2026-12-02_181508_7316973e.png",
      title: "تدريج Skin Fade للشعر الكيرلي",
      category: "تدريج احترافي",
      caption: "انتقال متدرّج نظيف على الجوانب مع الحفاظ على كثافة الشعر الكيرلي في الأعلى.",
      instagramUrl: "https://www.instagram.com/barber_ahmad_hassan/",
    },
    {
      id: "ig-dual-angle-fade",
      image: "/assets/aistudio/Screenshot_2026-12-02_181526_e74549ae.png",
      title: "تفاصيل التدريج من الجانبين والخلف",
      category: "دقة التدريج",
      caption: "تناسق كامل للتدريج الخلفي والجانبي مع تنظيف دقيق لحدود الرقبة.",
      instagramUrl: "https://www.instagram.com/barber_ahmad_hassan/",
    },
    {
      id: "ig-razor-neckline",
      image: "/assets/aistudio/Screenshot_2026-12-02_181639_c9beedfd.png",
      title: "تحديد الزوايا بالموس والمشط",
      category: "تصفيف الشعر",
      caption: "عمل يدوي دقيق بالمشط والموس لتشطيب أطراف الشعر الكيرلي داخل الصالون.",
      instagramUrl: "https://www.instagram.com/barber_ahmad_hassan/",
    },
    {
      id: "ig-groom-suit",
      image: "/assets/aistudio/Screenshot_2026-12-02_181911_41b594c4.png",
      title: "تجهيز العرسان والمناسبات الخاصة",
      category: "تجهيز VIP",
      caption: "إطلالة عريس متكاملة بالبدلة الرسمية مع قصة شعر نظيفة ولحية محددة.",
      instagramUrl: "https://www.instagram.com/barber_ahmad_hassan/",
    },
    {
      id: "ig-barber-pole-selfie",
      image: "/assets/aistudio/Screenshot_2026-12-02_181822_114edf3c.png",
      title: "إطلالة متجددة من كرسي الصالون",
      category: "قصة وتصفيف",
      caption: "لقطة طبيعية بعد الانتهاء من القصة والتصفيف أمام مرآة الصالون.",
      instagramUrl: "https://www.instagram.com/barber_ahmad_hassan/",
    },
    {
      id: "ig-trio-selfie",
      image: "/assets/aistudio/Screenshot_2026-12-02_181434_1bf7cc8a.png",
      title: "لقطة شبابية مع فريق الصالون",
      category: "أجواء الصالون",
      caption: "أجواء ودّية واهتمام بأدق تفاصيل تصفيف الشعر للجميع في جدرا.",
      instagramUrl: "https://www.instagram.com/barber_ahmad_hassan/",
    },
    {
      id: "ig-elder-guest",
      image: "/assets/aistudio/Screenshot_2026-12-02_181956_681c4333.png",
      title: "استقبال جميع الأعمار بكل ترحيب",
      category: "حلاقة كلاسيكية",
      caption: "خدمة راقية وابتسامة دائمة لجميع ضيوف صالون أحمد حسن في جبل لبنان.",
      instagramUrl: "https://www.instagram.com/barber_ahmad_hassan/",
    },
  ],

  reviews: [
    {
      id: "rev-1",
      author: "كريم منصور",
      rating: 5,
      date: "تقييم جوجل",
      text: "Perfect barber shop (ahmad hassan)",
      source: "جدرا، جبل لبنان",
    },
    {
      id: "rev-2",
      author: "هادي سليمان",
      rating: 5,
      date: "تقييم جوجل",
      text: "Ahmad hassan is my favourite barber 👑♥️",
      source: "زبون دائم",
    },
    {
      id: "rev-3",
      author: "رامي خوري",
      rating: 5,
      date: "تقييم جوجل",
      text: "أدق تدريج وقص شعر على خط الشوف الساحلي. نظافة تامة للأدوات والتزام ممتاز بالمواعيد.",
      source: "جدرا، جبل لبنان",
    },
    {
      id: "rev-4",
      author: "طارق ناصر",
      rating: 5,
      date: "تقييم جوجل",
      text: "أفضل حلاقة بالمنشفة الساخنة وتحديد لحية في المنطقة، استقبال راقي وخدمة يومية مريحة.",
      source: "جبل لبنان",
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

/** حساب حالة الدوام الفعلية مع احتساب عطلة يوم الإثنين بتوقيت لبنان */
export function getSalonOpenStatus(business: BusinessConfig): {
  isOpenToday: boolean;
  isMondayClosed: boolean;
  statusLabel: string;
} {
  let isMonday = false;
  try {
    const weekday = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Beirut",
      weekday: "short",
    }).format(new Date());
    isMonday = weekday === "Mon";
  } catch {
    isMonday = new Date().getDay() === 1;
  }

  if (isMonday) {
    return {
      isOpenToday: false,
      isMondayClosed: true,
      statusLabel: "مغلق اليوم (عطلة الإثنين)",
    };
  }

  return {
    isOpenToday: business.isOpen,
    isMondayClosed: false,
    statusLabel: business.isOpen ? "مفتوح الآن" : "مغلق حالياً",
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

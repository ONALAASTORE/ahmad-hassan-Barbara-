import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BarChart3,
  CalendarClock,
  Check,
  CheckCircle2,
  Cloud,
  CloudOff,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  Megaphone,
  MessageCircle,
  Plus,
  RotateCcw,
  Save,
  Scissors,
  ShieldCheck,
  Trash2,
  Upload,
  Wallet,
} from "lucide-react";
import {
  AnnouncementTone,
  APPOINTMENT_STATUS_LABELS,
  AppointmentRequest,
  AppointmentRequestStatus,
  BarberSiteConfig,
  BeforeAfterItem,
  BeforeAfterStylePreset,
  buildAppointmentReplyWhatsAppUrl,
  CATEGORY_LABELS,
  ClientReview,
  ComboPackageItem,
  DEFAULT_STYLE_PRESETS,
  extractLbpEditableValue,
  FAQ_CATEGORY_LABELS,
  FaqCategoryId,
  FaqConfigItem,
  formatLbpPrice,
  HERO_HIGHLIGHT_ICON_LABELS,
  HeroHighlightIconKey,
  HeroHighlightItem,
  MenuItem,
  normalizeLebaneseWhatsAppPhone,
  parseLbpNumber,
  sanitizeImageSrc,
  ServiceCategory,
  ShowcaseItem,
  UPLOADED_PHOTO_ASSETS,
  WorkingDaySchedule,
} from "../config/barberConfig";
import { useBarberConfig } from "../context/BarberConfigContext";

type AdminTab =
  | "business"
  | "services"
  | "faqs"
  | "tools_gallery"
  | "appointments"
  | "reviews_export";

export default function AdminPage() {
  const {
    config,
    navigateTo,
    adminStatus,
    loginAdmin,
    loginAdminWithGoogle,
    claimAdmin,
    logoutAdmin,
    saveConfigToServer,
    resetConfigOnServer,
    uploadAdminImage,
    fetchAdminFullConfig,
    fetchPendingReviews,
    moderateReview,
    fetchAppointments,
    createAppointment,
    updateAppointment,
    deleteAppointment,
  } = useBarberConfig();

  // Auth form states
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Admin dashboard states
  const [draft, setDraft] = useState<BarberSiteConfig>(config);
  const [activeTab, setActiveTab] = useState<AdminTab>("business");
  const [saveMessage, setSaveMessage] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingTarget, setUploadingTarget] = useState<string | null>(null);
  const [copiedExport, setCopiedExport] = useState(false);
  const [pendingReviews, setPendingReviews] = useState<ClientReview[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRequest[]>([]);
  const [apptFilter, setApptFilter] = useState<"all" | AppointmentRequestStatus>("all");
  const [newAppt, setNewAppt] = useState<{
    clientName: string;
    phone: string;
    serviceName: string;
    preferredDay: string;
    preferredTime: string;
    notes: string;
  }>({
    clientName: "",
    phone: "",
    serviceName: "",
    preferredDay: "",
    preferredTime: "",
    notes: "",
  });
  const [apptBusy, setApptBusy] = useState(false);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setDraft(config);
  }, [config]);

  useEffect(() => {
    if (!adminStatus.authenticated) return;
    let mounted = true;
    (async () => {
      const [fullCfg, pendingList, apptList] = await Promise.all([
        fetchAdminFullConfig(),
        fetchPendingReviews(),
        fetchAppointments(),
      ]);
      if (!mounted) return;
      if (fullCfg) setDraft(fullCfg);
      setPendingReviews(pendingList);
      setAppointments(apptList);
    })();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminStatus.authenticated]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const showNotice = (type: "ok" | "err", text: string) => {
    setSaveMessage({ type, text });
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => setSaveMessage(null), 4000);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSubmitting(true);
    const result = await loginAdmin(username, password);
    setAuthSubmitting(false);
    if (!result.ok) {
      setAuthError(result.error || "اسم المستخدم أو كلمة المرور غير صحيحة.");
      return;
    }
    setPassword("");
  };

  const handleGoogleLoginSubmit = async () => {
    setAuthError("");
    setAuthSubmitting(true);
    const result = await loginAdminWithGoogle();
    setAuthSubmitting(false);
    if (!result.ok) {
      setAuthError(result.error || "تعذر تسجيل الدخول بحساب جوجل.");
    }
  };

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (password !== confirmPassword) {
      setAuthError("كلمتا المرور غير متطابقتين.");
      return;
    }
    setAuthSubmitting(true);
    const result = await claimAdmin(username, password);
    setAuthSubmitting(false);
    if (!result.ok) {
      setAuthError(result.error || "تعذر إنشاء حساب الإدارة.");
      return;
    }
    setPassword("");
    setConfirmPassword("");
  };

  const handleSaveAll = async () => {
    setIsSaving(true);
    const result = await saveConfigToServer(draft);
    setIsSaving(false);
    if (result.ok) {
      showNotice("ok", "تم حفظ التغييرات وتحديث الموقع العام بنجاح.");
    } else {
      showNotice("err", result.error || "تعذر حفظ التغييرات.");
    }
  };

  const handleResetAll = async () => {
    setIsSaving(true);
    const result = await resetConfigOnServer();
    setIsSaving(false);
    if (result.ok) {
      showNotice("ok", "تمت استعادة الإعدادات الافتراضية للموقع.");
    } else {
      showNotice("err", result.error || "تعذر استعادة الإعدادات.");
    }
  };

  const handleImageFileChange = async (
    targetKey: string,
    file: File | undefined,
    onSuccess: (url: string) => void
  ) => {
    if (!file) return;
    setUploadingTarget(targetKey);
    const result = await uploadAdminImage(file);
    setUploadingTarget(null);
    if (result.ok && result.url) {
      onSuccess(result.url);
      showNotice("ok", "تم رفع الصورة بنجاح. اضغط «حفظ التغييرات» لتثبيتها.");
    } else {
      showNotice("err", result.error || "تعذر رفع الصورة.");
    }
  };

  // Draft updaters
  const updateDraftBusiness = (patch: Partial<BarberSiteConfig["business"]>) => {
    setDraft((prev) => ({
      ...prev,
      business: { ...prev.business, ...patch },
    }));
  };

  const handleUpdateService = (index: number, patch: Partial<MenuItem>) => {
    setDraft((prev) => {
      const next = [...prev.services];
      next[index] = { ...next[index], ...patch };
      return { ...prev, services: next };
    });
  };

  const handleMoveService = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= draft.services.length) return;
    setDraft((prev) => {
      const next = [...prev.services];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return { ...prev, services: next };
    });
  };

  const handleDeleteService = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      services: prev.services.filter((_, i) => i !== index),
    }));
  };

  const handleAddService = () => {
    const newItem: MenuItem = {
      id: `service-${Date.now()}`,
      category: "classic",
      categoryLabel: CATEGORY_LABELS.classic,
      name: "خدمة جديدة",
      duration: "30 دقيقة",
      priceMode: "fixed",
      priceLbp: "500,000 L.L.",
      consultationLabel: "حسب الاستشارة / اسأل الحلاق",
      description: "أضف وصف الخدمة هنا.",
    };
    setDraft((prev) => ({
      ...prev,
      services: [newItem, ...prev.services],
    }));
  };

  const handleUpdateTool = (index: number, patch: Partial<(typeof draft.tools)[number]>) => {
    setDraft((prev) => {
      const next = [...prev.tools];
      next[index] = { ...next[index], ...patch };
      return { ...prev, tools: next };
    });
  };

  const handleUpdateGalleryItem = (index: number, patch: Partial<ShowcaseItem>) => {
    setDraft((prev) => {
      const next = [...prev.gallery];
      next[index] = { ...next[index], ...patch };
      return { ...prev, gallery: next };
    });
  };

  const handleAddGalleryItem = () => {
    const newGallery: ShowcaseItem = {
      id: `ig-${Date.now()}`,
      image: UPLOADED_PHOTO_ASSETS[0].path,
      title: "إطلالة جديدة من الصالون",
      category: "تصفيف الشعر",
      filterCategory: "salon",
      caption: "قصة حديثة وتصفيف دقيق في جدرا.",
      styleNote: "ملاحظة ستايل قصيرة لتسهيل طلب نفس القصة عبر واتساب.",
      instagramUrl: draft.business.instagramUrl,
    };
    setDraft((prev) => ({
      ...prev,
      gallery: [newGallery, ...prev.gallery],
    }));
  };

  const handleDeleteGalleryItem = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((_, i) => i !== index),
    }));
  };

  const handleUpdateCombo = (index: number, patch: Partial<ComboPackageItem>) => {
    setDraft((prev) => {
      const next = [...(prev.combos || [])];
      next[index] = { ...next[index], ...patch };
      return { ...prev, combos: next };
    });
  };

  const handleAddCombo = () => {
    const newCombo: ComboPackageItem = {
      id: `combo-${Date.now()}`,
      name: "باقة توفير جديدة",
      badge: "عرض خاص",
      duration: "50 دقيقة",
      includedItems: ["قصة شعر أو تدريج", "تحديد لحية بالموس"],
      regularPriceLbp: "1,500,000 L.L.",
      comboPriceLbp: "1,250,000 L.L.",
      description: "باقة مخفّضة بالليرة اللبنانية تشمل أهم خدمات العناية اليومية.",
    };
    setDraft((prev) => ({
      ...prev,
      combos: [newCombo, ...(prev.combos || [])],
    }));
  };

  const handleDeleteCombo = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      combos: (prev.combos || []).filter((_, i) => i !== index),
    }));
  };

  const handleUpdateBeforeAfter = (index: number, patch: Partial<BeforeAfterItem>) => {
    setDraft((prev) => {
      const next = [...(prev.beforeAfter || [])];
      next[index] = { ...next[index], ...patch };
      return { ...prev, beforeAfter: next };
    });
  };

  const handleAddBeforeAfter = () => {
    const newPair: BeforeAfterItem = {
      id: `ba-${Date.now()}`,
      category: "fades",
      categoryLabel: CATEGORY_LABELS.fades,
      title: "تحول جديد قبل وبعد",
      subtitle: "نتيجة مباشرة داخل صالون أحمد حسن",
      beforeImage: "/assets/before-after/fade-before.jpg",
      afterImage: "/assets/before-after/fade-after.jpg",
      styleNote: "تفاصيل القصة والتدريج لإرسالها عبر واتساب.",
    };
    setDraft((prev) => ({
      ...prev,
      beforeAfter: [newPair, ...(prev.beforeAfter || [])],
    }));
  };

  const handleDeleteBeforeAfter = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      beforeAfter: (prev.beforeAfter || []).filter((_, i) => i !== index),
    }));
  };

  const resolvedStylePresets: BeforeAfterStylePreset[] =
    Array.isArray(draft.stylePresets) && draft.stylePresets.length > 0
      ? draft.stylePresets
      : DEFAULT_STYLE_PRESETS;

  const handleUpdateStylePreset = (
    index: number,
    patch: Partial<BeforeAfterStylePreset>
  ) => {
    setDraft((prev) => {
      const current =
        Array.isArray(prev.stylePresets) && prev.stylePresets.length > 0
          ? [...prev.stylePresets]
          : [...DEFAULT_STYLE_PRESETS];
      if (!current[index]) return prev;
      current[index] = { ...current[index], ...patch };
      return { ...prev, stylePresets: current };
    });
  };

  const handleMoveStylePreset = (index: number, dir: -1 | 1) => {
    setDraft((prev) => {
      const current =
        Array.isArray(prev.stylePresets) && prev.stylePresets.length > 0
          ? [...prev.stylePresets]
          : [...DEFAULT_STYLE_PRESETS];
      const target = index + dir;
      if (target < 0 || target >= current.length) return prev;
      const [moved] = current.splice(index, 1);
      current.splice(target, 0, moved);
      return { ...prev, stylePresets: current };
    });
  };

  const handleAddStylePreset = () => {
    setDraft((prev) => {
      const current =
        Array.isArray(prev.stylePresets) && prev.stylePresets.length > 0
          ? [...prev.stylePresets]
          : [...DEFAULT_STYLE_PRESETS];
      if (current.length >= 12) return prev;
      const newPreset: BeforeAfterStylePreset = {
        id: `style-${Date.now()}`,
        shortLabel: "ستايل جديد",
        categoryLabel: "تدريج وتصفيف حديث",
        title: "إطلالة جديدة من أعمال الصالون",
        subtitle: "ستايل مرجعي للمقارنة التفاعلية",
        styleNote: "اكتب ملاحظة الستايل المقترحة للعميل هنا.",
        thumb: "/assets/aistudio/Screenshot_2026-12-02_181526_e74549ae.png",
        afterImage: "/assets/aistudio/Screenshot_2026-12-02_181526_e74549ae.png",
        isRealPair: false,
      };
      return { ...prev, stylePresets: [...current, newPreset] };
    });
  };

  const handleDeleteStylePreset = (index: number) => {
    setDraft((prev) => {
      const current =
        Array.isArray(prev.stylePresets) && prev.stylePresets.length > 0
          ? prev.stylePresets
          : DEFAULT_STYLE_PRESETS;
      if (current.length <= 1) return prev;
      return { ...prev, stylePresets: current.filter((_, i) => i !== index) };
    });
  };

  const handleResetStylePresets = () => {
    setDraft((prev) => ({
      ...prev,
      stylePresets: DEFAULT_STYLE_PRESETS.map((p) => ({ ...p })),
    }));
    showNotice("ok", "تمت استعادة الستايلات الافتراضية الستة في المسودة. اضغط حفظ لتطبيقها.");
  };

  const handleUpdateReview = (index: number, patch: Partial<ClientReview>) => {
    setDraft((prev) => {
      const next = [...prev.reviews];
      next[index] = { ...next[index], ...patch };
      return { ...prev, reviews: next };
    });
  };

  const handleDeleteReview = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      reviews: prev.reviews.filter((_, i) => i !== index),
    }));
  };

  const handleAddReview = () => {
    const newRev: ClientReview = {
      id: `rev-${Date.now()}`,
      author: "اسم العميل",
      rating: 5,
      date: "تقييم جوجل",
      text: "تعليق العميل المميز.",
      source: draft.business.locationLabel,
      status: "approved",
    };
    setDraft((prev) => ({
      ...prev,
      reviews: [newRev, ...prev.reviews],
    }));
  };

  const handleUpdateHeroHighlight = (index: number, patch: Partial<HeroHighlightItem>) => {
    setDraft((prev) => {
      const next = [...prev.heroHighlights];
      next[index] = { ...next[index], ...patch };
      return { ...prev, heroHighlights: next };
    });
  };

  const handleUpdateWorkingDay = (index: number, patch: Partial<WorkingDaySchedule>) => {
    setDraft((prev) => {
      const next = [...prev.workingDays];
      next[index] = { ...next[index], ...patch };
      return { ...prev, workingDays: next };
    });
  };

  const handleUpdateFaq = (index: number, patch: Partial<FaqConfigItem>) => {
    setDraft((prev) => {
      const next = [...prev.faqs];
      next[index] = { ...next[index], ...patch };
      return { ...prev, faqs: next };
    });
  };

  const handleMoveFaq = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= draft.faqs.length) return;
    setDraft((prev) => {
      const next = [...prev.faqs];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return { ...prev, faqs: next };
    });
  };

  const handleAddFaq = () => {
    const newItem: FaqConfigItem = {
      id: `faq-${Date.now()}`,
      category: "booking",
      categoryLabel: FAQ_CATEGORY_LABELS.booking,
      question: "سؤال شائع جديد",
      answer: "اكتب الإجابة الواضحة هنا.",
    };
    setDraft((prev) => ({ ...prev, faqs: [newItem, ...prev.faqs] }));
  };

  const handleDeleteFaq = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((_, i) => i !== index),
    }));
  };

  const handleModeratePendingReview = async (
    reviewId: string,
    action: "approve" | "hide" | "delete"
  ) => {
    const res = await moderateReview(reviewId, action);
    if (!res.ok) {
      showNotice("err", res.error || "تعذر تحديث حالة التقييم.");
      return;
    }
    setPendingReviews(res.pending || []);
    if (action === "approve" && res.approvedReview) {
      const nextDraft: BarberSiteConfig = {
        ...draft,
        reviews: [res.approvedReview as ClientReview, ...draft.reviews],
      };
      setDraft(nextDraft);
      if (!res.persistedToConfig) {
        await saveConfigToServer(nextDraft);
      }
      showNotice("ok", "تم اعتماد التقييم ونشره في الموقع العام.");
    } else {
      showNotice("ok", "تم حذف التقييم من قائمة الانتظار.");
    }
  };

  const handleAddAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAppt.clientName.trim()) return;
    setApptBusy(true);
    const res = await createAppointment({
      clientName: newAppt.clientName.trim(),
      phone: newAppt.phone.trim(),
      serviceName: newAppt.serviceName.trim(),
      preferredDay: newAppt.preferredDay.trim(),
      preferredTime: newAppt.preferredTime.trim(),
      notes: newAppt.notes.trim(),
      status: "pending",
    });
    setApptBusy(false);
    if (!res.ok) {
      showNotice("err", res.error || "تعذر إضافة طلب الموعد.");
      return;
    }
    setAppointments(res.appointments || []);
    setNewAppt({
      clientName: "",
      phone: "",
      serviceName: "",
      preferredDay: "",
      preferredTime: "",
      notes: "",
    });
    showNotice("ok", "تم تسجيل طلب الموعد بنجاح.");
  };

  const handleChangeApptStatus = async (id: string, status: AppointmentRequestStatus) => {
    const res = await updateAppointment(id, { status });
    if (!res.ok) {
      showNotice("err", res.error || "تعذر تحديث حالة الموعد.");
      return;
    }
    setAppointments(res.appointments || []);
  };

  const handleDeleteAppt = async (id: string) => {
    const res = await deleteAppointment(id);
    if (!res.ok) {
      showNotice("err", res.error || "تعذر حذف الموعد.");
      return;
    }
    setAppointments(res.appointments || []);
    showNotice("ok", "تم حذف سجل الموعد.");
  };

  const handleCopyExport = async () => {
    const exportSnippet = `export const DEFAULT_BARBER_CONFIG: BarberSiteConfig = ${JSON.stringify(
      draft,
      null,
      2
    )};`;
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(exportSnippet);
      setCopiedExport(true);
      setTimeout(() => setCopiedExport(false), 2500);
    }
  };

  return (
    <div
      dir="rtl"
      lang="ar"
      className="min-h-screen bg-transparent text-[#111111] font-sans flex flex-col"
    >
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#D4AF37]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#D4AF37] to-[#9E7B1C] text-[#0A0A0A] flex items-center justify-center shadow-lg">
              <Scissors className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <p className="font-serif text-base sm:text-lg font-bold text-[#111111] leading-none">
                لوحة إدارة الصالون
              </p>
              <p className="text-[11px] text-[#9E7711] mt-1">
                <span dir="ltr" className="font-mono inline-block">
                  {config.business.handle}
                </span>{" "}
                · لوحة الإدارة
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigateTo("/")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#FFFFFF] hover:bg-black/5 text-[#111111] border border-black/15 rounded-lg transition-colors cursor-pointer min-h-[38px]"
            >
              <ArrowRight className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
              <span>العودة للموقع</span>
            </button>

            {adminStatus.authenticated && (
              <button
                type="button"
                onClick={logoutAdmin}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-lg transition-colors cursor-pointer min-h-[38px]"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>تسجيل الخروج</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col justify-center max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {adminStatus.loading ? (
          <div className="max-w-md mx-auto w-full text-center py-16 text-sm text-[#111111]/60">
            جاري التحقق من حالة الجلسة...
          </div>
        ) : !adminStatus.authenticated ? (
          /* Clean White-Gold 3D-Styled Login or First-Run Setup Card */
          <div className="max-w-md mx-auto w-full">
            <div className="relative rounded-2xl p-[1px] bg-gradient-to-b from-[#D4AF37]/60 via-[#D4AF37]/25 to-black/10 shadow-[0_24px_60px_rgba(0,0,0,0.08)]">
              <div className="rounded-2xl bg-[#FFFFFF] p-7 sm:p-9 space-y-6">
                <div className="text-center space-y-2.5">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FFFFFF] border border-[#D4AF37]/50 shadow-[0_10px_25px_rgba(212,175,55,0.18)] flex items-center justify-center">
                    {adminStatus.configured ? (
                      <Lock className="w-6 h-6 text-[#D4AF37]" aria-hidden="true" />
                    ) : (
                      <KeyRound className="w-6 h-6 text-[#D4AF37]" aria-hidden="true" />
                    )}
                  </div>

                  <h1 className="font-serif text-2xl font-bold text-[#111111]">
                    {adminStatus.configured ? "تسجيل دخول الإدارة" : "إعداد حساب الإدارة الأول"}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#111111]/65 leading-relaxed">
                    {adminStatus.configured
                      ? "هذه الصفحة مخصصة لمسؤول صالون أحمد حسن فقط لتعديل الأسعار والخدمات والبيانات."
                      : "لم يتم ضبط بيانات الإدارة بعد. أنشئ اسم المستخدم وكلمة المرور الآن لتأمين لوحة التحكم."}
                  </p>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 text-center"
                  >
                    {authError}
                  </div>
                )}

                <div className="space-y-3">
                  <button
                    type="button"
                    disabled={authSubmitting}
                    onClick={handleGoogleLoginSubmit}
                    className="w-full py-3 px-4 rounded-xl bg-[#FFFFFF] hover:bg-[#FBF6E6] border border-[#D4AF37]/60 text-[#111111] font-bold text-xs sm:text-sm flex items-center justify-center gap-2.5 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Cloud className="w-4 h-4 text-[#9E7711]" aria-hidden="true" />
                    <span>تسجيل الدخول بحساب جوجل (سحابة Firebase)</span>
                  </button>
                  <div className="flex items-center gap-3 text-[11px] text-[#111111]/45">
                    <span className="h-px flex-1 bg-black/10" />
                    <span>أو عبر الحساب المحلي</span>
                    <span className="h-px flex-1 bg-black/10" />
                  </div>
                </div>

                {adminStatus.configured ? (
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="admin-username"
                        className="block text-xs font-medium text-[#111111]/80"
                      >
                        اسم المستخدم
                      </label>
                      <input
                        id="admin-username"
                        type="text"
                        dir="ltr"
                        required
                        autoComplete="username"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          setAuthError("");
                        }}
                        placeholder="اسم المستخدم"
                        className="w-full px-4 py-3 text-sm bg-[#FFFFFF] border border-black/15 focus:border-[#D4AF37] rounded-xl text-[#111111] shadow-[inset_0_1px_3px_rgba(0,0,0,0.06)] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="admin-password"
                        className="block text-xs font-medium text-[#111111]/80"
                      >
                        كلمة المرور
                      </label>
                      <input
                        id="admin-password"
                        type="password"
                        dir="ltr"
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setAuthError("");
                        }}
                        placeholder="كلمة المرور"
                        className="w-full px-4 py-3 text-sm bg-[#FFFFFF] border border-black/15 focus:border-[#D4AF37] rounded-xl text-[#111111] shadow-[inset_0_1px_3px_rgba(0,0,0,0.06)] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={authSubmitting}
                      className="w-full py-3.5 bg-gradient-to-b from-[#E5C45A] to-[#C29B27] hover:from-[#ECCF6E] hover:to-[#CFA831] text-[#0A0A0A] font-bold text-sm rounded-xl shadow-[0_10px_25px_rgba(212,175,55,0.25),inset_0_1px_0_rgba(255,255,255,0.45)] transition-all cursor-pointer disabled:opacity-60"
                    >
                      {authSubmitting ? "جاري التحقق..." : "دخول إلى لوحة الإدارة"}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleClaimSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="claim-username"
                        className="block text-xs font-medium text-[#111111]/80"
                      >
                        اختر اسم المستخدم
                      </label>
                      <input
                        id="claim-username"
                        type="text"
                        dir="ltr"
                        required
                        minLength={2}
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          setAuthError("");
                        }}
                        placeholder="مثال: Ahmad"
                        className="w-full px-4 py-3 text-sm bg-[#FFFFFF] border border-black/15 focus:border-[#D4AF37] rounded-xl text-[#111111] shadow-[inset_0_1px_3px_rgba(0,0,0,0.06)] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="claim-password"
                        className="block text-xs font-medium text-[#111111]/80"
                      >
                        اختر كلمة المرور (6 أحرف على الأقل)
                      </label>
                      <input
                        id="claim-password"
                        type="password"
                        dir="ltr"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setAuthError("");
                        }}
                        placeholder="••••••"
                        className="w-full px-4 py-3 text-sm bg-[#FFFFFF] border border-black/15 focus:border-[#D4AF37] rounded-xl text-[#111111] shadow-[inset_0_1px_3px_rgba(0,0,0,0.06)] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="claim-confirm"
                        className="block text-xs font-medium text-[#111111]/80"
                      >
                        تأكيد كلمة المرور
                      </label>
                      <input
                        id="claim-confirm"
                        type="password"
                        dir="ltr"
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          setAuthError("");
                        }}
                        placeholder="••••••"
                        className="w-full px-4 py-3 text-sm bg-[#FFFFFF] border border-black/15 focus:border-[#D4AF37] rounded-xl text-[#111111] shadow-[inset_0_1px_3px_rgba(0,0,0,0.06)] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={authSubmitting}
                      className="w-full py-3.5 bg-gradient-to-b from-[#E5C45A] to-[#C29B27] hover:from-[#ECCF6E] hover:to-[#CFA831] text-[#0A0A0A] font-bold text-sm rounded-xl shadow-[0_10px_25px_rgba(212,175,55,0.25),inset_0_1px_0_rgba(255,255,255,0.45)] transition-all cursor-pointer disabled:opacity-60"
                    >
                      {authSubmitting ? "جاري الحفظ..." : "حفظ بيانات الإدارة والدخول"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Authenticated Admin Dashboard */
          <div className="space-y-6 w-full self-start">
            {/* Top Action & Status Banner */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[#FFFFFF] border border-[#D4AF37]/35 shadow-[0_14px_38px_rgba(0,0,0,0.06)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#9E7711] font-medium">
                  <ShieldCheck className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                  <span>جلسة إدارة نشطة · {adminStatus.username}</span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${
                      adminStatus.cloudMode
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                        : "bg-amber-50 border-amber-200 text-amber-800"
                    }`}
                  >
                    {adminStatus.cloudMode ? (
                      <>
                        <Cloud className="w-3 h-3" aria-hidden="true" />
                        <span>سحابة Firebase نشطة</span>
                      </>
                    ) : (
                      <>
                        <CloudOff className="w-3 h-3" aria-hidden="true" />
                        <span>وضع محلي</span>
                      </>
                    )}
                  </span>
                </div>
                <h1 className="font-serif text-2xl font-bold text-[#111111]">
                  إدارة محتوى {draft.business.name}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleResetAll}
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-[#FFFFFF] hover:bg-amber-50 text-amber-800 border border-amber-300 rounded-lg transition-colors cursor-pointer min-h-[42px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>استعادة الافتراضي</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveAll}
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] rounded-lg transition-colors shadow-lg cursor-pointer min-h-[42px] disabled:opacity-60"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>{isSaving ? "جاري الحفظ..." : "حفظ التغييرات"}</span>
                </button>
              </div>
            </div>

            {saveMessage && (
              <div
                role="status"
                className={`p-4 rounded-xl border text-sm flex items-center gap-2.5 ${
                  saveMessage.type === "ok"
                    ? "bg-[#FFFFFF] border-[#D4AF37]/50 text-[#111111]"
                    : "bg-red-50 border-red-200 text-red-700"
                }`}
              >
                <Check className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                <span>{saveMessage.text}</span>
              </div>
            )}

            {/* Live Operations Summary Dashboard */}
            {(() => {
              const pendingCount = appointments.filter((a) => a.status === "pending").length;
              const confirmedCount = appointments.filter((a) => a.status === "confirmed").length;
              const completedCount = appointments.filter((a) => a.status === "completed").length;

              const priceLookup = new Map<string, number>();
              for (const s of draft.services) {
                if (s.priceMode !== "consultation") {
                  priceLookup.set(s.name.trim(), parseLbpNumber(s.priceLbp));
                }
              }
              for (const c of draft.combos || []) {
                priceLookup.set(c.name.trim(), parseLbpNumber(c.comboPriceLbp));
              }

              const estimatedValueLbp = appointments
                .filter((a) => a.status === "confirmed" || a.status === "completed")
                .reduce((sum, a) => sum + (priceLookup.get((a.serviceName || "").trim()) || 0), 0);

              const serviceCountMap = new Map<string, number>();
              for (const a of appointments) {
                const key = (a.serviceName || "").trim() || "غير محدد";
                serviceCountMap.set(key, (serviceCountMap.get(key) || 0) + 1);
              }
              const topServices = Array.from(serviceCountMap.entries())
                .sort((a, b) => b[1] - a[1])
                .slice(0, 4);
              const maxSvcCount = topServices[0]?.[1] || 1;
              const bannerOn = Boolean(
                draft.business.announcementEnabled &&
                  (draft.business.announcementText || "").trim()
              );

              return (
                <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-black/10 shadow-[0_10px_30px_rgba(0,0,0,0.04)] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                      <h2 className="font-serif text-base font-bold text-[#111111]">
                        ملخص العمليات اليومي
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const nextEnabled = !draft.business.announcementEnabled;
                        updateDraftBusiness({
                          announcementEnabled: nextEnabled,
                          announcementText:
                            nextEnabled && !(draft.business.announcementText || "").trim()
                              ? "مغلق اليوم لعطلة رسمية، نعود لاستقبالكم غداً."
                              : draft.business.announcementText,
                          announcementTone: draft.business.announcementTone || "closed",
                        });
                        setActiveTab("business");
                        showNotice(
                          "ok",
                          nextEnabled
                            ? "تم تفعيل شريط التنبيه في المسودة — اضغط «حفظ التغييرات» لنشره للعملاء."
                            : "تم إيقاف شريط التنبيه في المسودة — اضغط «حفظ التغييرات» لتحديث الموقع."
                        );
                      }}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                        bannerOn
                          ? "bg-[#8B1E24] text-white border-[#8B1E24]"
                          : "bg-[#FAF8F3] hover:bg-[#FBF6E6] text-[#7D5B07] border-[#D4AF37]/45"
                      }`}
                    >
                      <Megaphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{bannerOn ? "شريط العطلة مفعّل (تعديل)" : "تفعيل تنبيه عطلة / إعلان"}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setApptFilter("pending");
                        setActiveTab("appointments");
                      }}
                      className="p-3.5 rounded-xl bg-[#FBF6E6]/75 border border-[#D4AF37]/40 text-right hover:border-[#D4AF37] transition-colors cursor-pointer"
                    >
                      <p className="text-[11px] text-[#7D5B07] font-semibold">طلبات بانتظار التأكيد</p>
                      <p className="text-2xl font-bold font-mono text-[#111111] mt-1">{pendingCount}</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setApptFilter("confirmed");
                        setActiveTab("appointments");
                      }}
                      className="p-3.5 rounded-xl bg-[#FAF8F3] border border-black/10 text-right hover:border-[#D4AF37]/60 transition-colors cursor-pointer"
                    >
                      <p className="text-[11px] text-[#111111]/65 font-medium">مواعيد مؤكدة</p>
                      <p className="text-2xl font-bold font-mono text-[#111111] mt-1">{confirmedCount}</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setApptFilter("completed");
                        setActiveTab("appointments");
                      }}
                      className="p-3.5 rounded-xl bg-[#FAF8F3] border border-black/10 text-right hover:border-[#D4AF37]/60 transition-colors cursor-pointer"
                    >
                      <p className="text-[11px] text-[#111111]/65 font-medium">مواعيد مكتملة</p>
                      <p className="text-2xl font-bold font-mono text-[#111111] mt-1">{completedCount}</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("reviews_export")}
                      className="p-3.5 rounded-xl bg-[#FAF8F3] border border-black/10 text-right hover:border-[#D4AF37]/60 transition-colors cursor-pointer"
                    >
                      <p className="text-[11px] text-[#111111]/65 font-medium">تقييمات بانتظار المراجعة</p>
                      <p className="text-2xl font-bold font-mono text-[#111111] mt-1">
                        {pendingReviews.length}
                      </p>
                    </button>

                    <div className="col-span-2 lg:col-span-1 p-3.5 rounded-xl bg-[#111111] text-white text-right border border-[#D4AF37]/40">
                      <p className="text-[11px] text-[#E6C575] inline-flex items-center gap-1">
                        <Wallet className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>قيمة المؤكد والمكتمل</span>
                      </p>
                      <p dir="ltr" className="text-base sm:text-lg font-bold font-mono text-white mt-1.5 text-right tabular-nums">
                        {estimatedValueLbp.toLocaleString("en-US")} L.L.
                      </p>
                    </div>
                  </div>

                  {topServices.length > 0 && (
                    <div className="pt-3 border-t border-black/[0.07] space-y-2.5">
                      <p className="text-xs font-bold text-[#8A650B]">
                        أكثر الخدمات طلباً (حسب سجل المواعيد الفعلي)
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {topServices.map(([name, count]) => (
                          <div key={name} className="space-y-1">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="text-[#111111]/85 font-medium truncate">{name}</span>
                              <span className="font-mono font-bold text-[#8A650B] shrink-0">
                                {count}
                              </span>
                            </div>
                            <div className="h-2 rounded-full bg-black/[0.06] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-l from-[#D4AF37] to-[#C69C2B] transition-all"
                                style={{ width: `${Math.max(10, Math.round((count / maxSvcCount) * 100))}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center gap-2 p-1.5 bg-[#FFFFFF] border border-black/10 rounded-xl w-fit">
              {(
                [
                  { id: "business", label: "1. بيانات الصالون والدوام" },
                  { id: "services", label: `2. الخدمات (${draft.services.length})` },
                  { id: "faqs", label: `3. الأسئلة الشائعة (${draft.faqs.length})` },
                  { id: "tools_gallery", label: "4. الأدوات والمعرض" },
                  {
                    id: "appointments",
                    label: `5. المواعيد (${appointments.filter((a) => a.status === "pending").length})`,
                  },
                  {
                    id: "reviews_export",
                    label: `6. التقييمات${pendingReviews.length > 0 ? ` (${pendingReviews.length} جديدة)` : ""}`,
                  },
                ] as { id: AdminTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-[#D4AF37] text-[#0A0A0A]"
                      : "text-[#111111]/70 hover:text-[#111111] hover:bg-black/5"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab 1: Business Details */}
            {activeTab === "business" && (
              <div className="p-6 bg-[#FFFFFF] border border-black/10 rounded-2xl space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-[#111111]/70 block">اسم الصالون</label>
                    <input
                      type="text"
                      value={draft.business.name}
                      onChange={(e) => updateDraftBusiness({ name: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-[#111111]/70 block">الشعار النصي</label>
                    <input
                      type="text"
                      value={draft.business.tagline}
                      onChange={(e) => updateDraftBusiness({ tagline: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-[#111111]/70 block">حساب إنستغرام</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={draft.business.handle}
                      onChange={(e) => updateDraftBusiness({ handle: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-[#111111]/70 block">رابط إنستغرام</label>
                    <input
                      type="url"
                      dir="ltr"
                      value={draft.business.instagramUrl}
                      onChange={(e) => updateDraftBusiness({ instagramUrl: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-[#111111]/70 block">المنطقة المختصرة</label>
                    <input
                      type="text"
                      value={draft.business.locationLabel}
                      onChange={(e) => updateDraftBusiness({ locationLabel: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-[#111111]/70 block">العنوان الكامل</label>
                    <input
                      type="text"
                      value={draft.business.addressFull}
                      onChange={(e) => updateDraftBusiness({ addressFull: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-[#111111]/70 block">رمز الموقع على الخريطة</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={draft.business.plusCode}
                      onChange={(e) => updateDraftBusiness({ plusCode: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-[#111111]/70 block">رابط خرائط جوجل</label>
                    <input
                      type="url"
                      dir="ltr"
                      value={draft.business.directionsUrl}
                      onChange={(e) => updateDraftBusiness({ directionsUrl: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-[#111111]/70 block">ساعات العمل</label>
                    <input
                      type="text"
                      value={draft.business.hours}
                      onChange={(e) => updateDraftBusiness({ hours: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-xs text-[#111111]/70 block">حالة الدوام ونص ساعات العمل</label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => updateDraftBusiness({ isOpen: !draft.business.isOpen })}
                        className={`px-4 py-2.5 text-xs font-bold rounded-lg border transition-colors shrink-0 cursor-pointer ${
                          draft.business.isOpen
                            ? "bg-[#D4AF37] text-[#0A0A0A] border-[#D4AF37]"
                            : "bg-[#FFFFFF] text-amber-800 border-black/15"
                        }`}
                      >
                        {draft.business.isOpen ? "مفتوح الآن" : "مغلق حالياً"}
                      </button>
                      <input
                        type="text"
                        value={draft.business.hoursStatusText}
                        onChange={(e) =>
                          updateDraftBusiness({ hoursStatusText: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-[#111111]/70 block">
                      رقم الواتساب الدولي (بدون +)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={draft.business.whatsappNumber}
                      onChange={(e) => updateDraftBusiness({ whatsappNumber: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-[#111111]/70 block">رقم الهاتف المعروض</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={draft.business.phoneDisplay}
                      onChange={(e) => updateDraftBusiness({ phoneDisplay: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-[#111111]/70 block">التقييم العام</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={draft.business.rating}
                      onChange={(e) => updateDraftBusiness({ rating: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-[#111111]/70 block">عدد تقييمات جوجل الأساسي</label>
                    <input
                      type="number"
                      dir="ltr"
                      min={0}
                      value={draft.business.reviewCount}
                      onChange={(e) =>
                        updateDraftBusiness({
                          reviewCount: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                    />
                  </div>
                </div>

                {/* WhatsApp message templates & CTA Button Label */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-black/10">
                  <div className="space-y-1.5">
                    <label className="text-xs text-[#111111]/70 block">
                      نص أزرار التواصل الرئيسي
                    </label>
                    <input
                      type="text"
                      value={draft.business.ctaLabel ?? "تواصل معنا"}
                      onChange={(e) =>
                        updateDraftBusiness({ ctaLabel: e.target.value })
                      }
                      placeholder="تواصل معنا"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-[#111111]/70 block">
                      نص رسالة الواتساب العامة
                    </label>
                    <input
                      type="text"
                      value={draft.business.bookingMessageTemplate}
                      onChange={(e) =>
                        updateDraftBusiness({ bookingMessageTemplate: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-[#111111]/70 block">
                      قالب رسالة تواصل لخدمة (استخدم {"{service}"} و {"{price}"})
                    </label>
                    <input
                      type="text"
                      value={draft.business.serviceBookingTemplate}
                      onChange={(e) =>
                        updateDraftBusiness({ serviceBookingTemplate: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                    />
                  </div>
                </div>

                {/* Holiday / Closed-Today Storefront Announcement Banner */}
                <div className="pt-4 border-t border-black/10 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold text-[#111111] flex items-center gap-2">
                        <Megaphone className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                        <span>شريط الإعلان أو العطلة أعلى الموقع</span>
                      </p>
                      <p className="text-xs text-[#111111]/60">
                        يظهر مباشرةً أسفل الشريط العلوي لإبلاغ العملاء بالعطل الرسمية أو ساعات العمل الخاصة.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraftBusiness({
                          announcementEnabled: !draft.business.announcementEnabled,
                        })
                      }
                      aria-pressed={Boolean(draft.business.announcementEnabled)}
                      className={`px-4 py-2 text-xs font-bold rounded-lg border transition-colors cursor-pointer ${
                        draft.business.announcementEnabled
                          ? "bg-[#8B1E24] text-white border-[#8B1E24]"
                          : "bg-[#FFFFFF] text-[#111111]/75 border-black/15 hover:border-[#D4AF37]"
                      }`}
                    >
                      {draft.business.announcementEnabled ? "مفعّل على الموقع" : "موقوف حالياً"}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    <div className="md:col-span-3 space-y-1.5">
                      <label className="text-xs text-[#111111]/70 block">لون الشريط</label>
                      <select
                        value={draft.business.announcementTone || "closed"}
                        onChange={(e) =>
                          updateDraftBusiness({
                            announcementTone: e.target.value as AnnouncementTone,
                          })
                        }
                        className="w-full px-3 py-2.5 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg"
                      >
                        <option value="closed">تنبيه عطلة / إغلاق (أحمر داكن)</option>
                        <option value="gold">عرض / إعلان مميز (ذهبي)</option>
                        <option value="info">ملاحظة عامة (أسود أنيق)</option>
                      </select>
                    </div>

                    <div className="md:col-span-9 space-y-1.5">
                      <label className="text-xs text-[#111111]/70 block">نص الإعلان الظاهر للزوار</label>
                      <input
                        type="text"
                        maxLength={240}
                        value={draft.business.announcementText || ""}
                        onChange={(e) =>
                          updateDraftBusiness({ announcementText: e.target.value })
                        }
                        placeholder="مثال: مغلق اليوم لعطلة رسمية، نعود لاستقبالكم غداً الساعة 10:00 صباحاً."
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="text-[#111111]/60 font-medium">قوالب سريعة:</span>
                    {[
                      {
                        label: "عطلة رسمية اليوم",
                        tone: "closed" as AnnouncementTone,
                        text: "مغلق اليوم لعطلة رسمية، نعود لاستقبالكم غداً الساعة 10:00 صباحاً.",
                      },
                      {
                        label: "ساعات عمل خاصة",
                        tone: "info" as AnnouncementTone,
                        text: "ساعات عمل خاصة اليوم: من 12:00 ظهراً حتى 6:00 مساءً.",
                      },
                      {
                        label: "أولوية للمواعيد المسبقة",
                        tone: "gold" as AnnouncementTone,
                        text: "نستقبل اليوم حسب الأولوية للمواعيد المؤكدة مسبقاً — احجز عبر الموقع أو واتساب.",
                      },
                    ].map((tpl) => (
                      <button
                        key={tpl.label}
                        type="button"
                        onClick={() =>
                          updateDraftBusiness({
                            announcementEnabled: true,
                            announcementTone: tpl.tone,
                            announcementText: tpl.text,
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-[#FAF8F3] hover:bg-[#FBF6E6] border border-[#D4AF37]/35 text-[#7D5B07] font-semibold cursor-pointer"
                      >
                        {tpl.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3D Scene Photos & Logo Manager */}
                <div className="pt-4 border-t border-black/10 space-y-3">
                  <p className="text-xs font-semibold text-[#9E7711]">
                    صور الجولة ثلاثية الأبعاد والشعار
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {(
                      [
                        { key: "storefrontExterior", label: "صورة الواجهة الخارجية" },
                        { key: "salonInterior", label: "صورة الصالون الداخلية" },
                        { key: "logo", label: "صورة الشعار والحساب" },
                      ] as const
                    ).map((field) => (
                      <div
                        key={field.key}
                        className="p-3.5 rounded-xl bg-[#FFFFFF] border border-black/10 space-y-2.5"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={sanitizeImageSrc(draft.brandImages[field.key])}
                            alt={field.label}
                            className="w-12 h-12 rounded-lg object-cover border border-black/15 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-[#111111]">{field.label}</p>
                            <label className="inline-flex items-center gap-1 text-[11px] text-[#9E7711] hover:text-[#111111] mt-1 cursor-pointer">
                              <Upload className="w-3 h-3" aria-hidden="true" />
                              <span>
                                {uploadingTarget === `brand-${field.key}`
                                  ? "جاري الرفع..."
                                  : "رفع صورة جديدة"}
                              </span>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                className="sr-only"
                                onChange={(e) =>
                                  handleImageFileChange(
                                    `brand-${field.key}`,
                                    e.target.files?.[0],
                                    (url) =>
                                      setDraft((prev) => ({
                                        ...prev,
                                        brandImages: { ...prev.brandImages, [field.key]: url },
                                      }))
                                  )
                                }
                              />
                            </label>
                          </div>
                        </div>

                        <select
                          aria-label={field.label}
                          value={
                            UPLOADED_PHOTO_ASSETS.some(
                              (a) => a.path === draft.brandImages[field.key]
                            )
                              ? draft.brandImages[field.key]
                              : ""
                          }
                          onChange={(e) => {
                            if (!e.target.value) return;
                            setDraft((prev) => ({
                              ...prev,
                              brandImages: { ...prev.brandImages, [field.key]: e.target.value },
                            }));
                          }}
                          className="w-full px-2.5 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                        >
                          <option value="">اختر من الصور المرفوعة...</option>
                          {UPLOADED_PHOTO_ASSETS.map((asset) => (
                            <option key={asset.path} value={asset.path}>
                              {asset.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Working Days Schedule Manager */}
                <div className="pt-4 border-t border-black/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#9E7711]">
                      أيام العمل والعطلة الأسبوعية
                    </p>
                    <span className="text-[11px] text-[#111111]/55">
                      يُحدّث تلقائياً حالة الصالون (مفتوح / مغلق) في الواجهة والأسئلة والتذييل
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {draft.workingDays.map((day, idx) => (
                      <div
                        key={day.key}
                        className={`p-3 rounded-xl border space-y-2 ${
                          day.isOpen
                            ? "bg-[#FBF8EE]/60 border-[#D4AF37]/35"
                            : "bg-black/[0.025] border-black/10"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#111111]">{day.labelAr}</span>
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateWorkingDay(idx, {
                                isOpen: !day.isOpen,
                                hours: !day.isOpen
                                  ? draft.business.hours
                                  : "مغلق",
                              })
                            }
                            className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                              day.isOpen
                                ? "bg-[#D4AF37] text-[#0A0A0A]"
                                : "bg-black/10 text-[#111111]/70"
                            }`}
                          >
                            {day.isOpen ? "مفتوح" : "مغلق"}
                          </button>
                        </div>
                        <input
                          type="text"
                          disabled={!day.isOpen}
                          value={day.hours}
                          onChange={(e) => handleUpdateWorkingDay(idx, { hours: e.target.value })}
                          placeholder="ساعات العمل"
                          className="w-full px-2.5 py-1.5 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111] disabled:opacity-50"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Editable 3 Hero Highlight Cards */}
                <div className="pt-4 border-t border-black/10 space-y-3">
                  <p className="text-xs font-semibold text-[#9E7711]">
                    بطاقات المزايا الثلاث في الواجهة الرئيسية (فوق/جانب الجولة ثلاثية الأبعاد)
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {draft.heroHighlights.map((card, idx) => (
                      <div
                        key={card.id}
                        className="p-4 rounded-xl bg-[#FFFFFF] border border-black/10 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-[#9E7711]">
                            بطاقة #{idx + 1}
                          </span>
                          <select
                            aria-label={`أيقونة بطاقة ${idx + 1}`}
                            value={card.iconKey}
                            onChange={(e) =>
                              handleUpdateHeroHighlight(idx, {
                                iconKey: e.target.value as HeroHighlightIconKey,
                              })
                            }
                            className="px-2 py-1 text-[11px] bg-[#FFFFFF] border border-black/15 rounded-md text-[#111111]"
                          >
                            {Object.entries(HERO_HIGHLIGHT_ICON_LABELS).map(([k, lbl]) => (
                              <option key={k} value={k}>
                                {lbl}
                              </option>
                            ))}
                          </select>
                        </div>
                        <input
                          type="text"
                          value={card.title}
                          onChange={(e) =>
                            handleUpdateHeroHighlight(idx, { title: e.target.value })
                          }
                          placeholder="عنوان البطاقة"
                          className="w-full px-3 py-2 text-xs font-semibold bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                        />
                        <textarea
                          rows={2}
                          value={card.desc}
                          onChange={(e) =>
                            handleUpdateHeroHighlight(idx, { desc: e.target.value })
                          }
                          placeholder="وصف مختصر"
                          className="w-full px-3 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Services & Pricing Manager */}
            {activeTab === "services" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <p className="text-xs sm:text-sm text-[#111111]/70">
                    أضف خدمات جديدة أو عدّل الأسعار بالليرة اللبنانية (L.L.) أو حسب الاستشارة والترتيب،
                    وسينعكس التغيير تلقائياً في القائمة وروابط التواصل عبر واتساب.
                  </p>
                  <button
                    type="button"
                    onClick={handleAddService}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-xs rounded-lg transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>إضافة خدمة جديدة</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {draft.services.map((service, index) => (
                    <div
                      key={service.id}
                      className="p-5 bg-[#FFFFFF] border border-black/10 rounded-xl space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-mono text-[#9E7711]">
                          #{index + 1} · {service.name}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleMoveService(index, -1)}
                            disabled={index === 0}
                            aria-label="تحريك للأعلى"
                            className="p-1.5 rounded bg-black/5 hover:bg-black/10 text-[#111111] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveService(index, 1)}
                            disabled={index === draft.services.length - 1}
                            aria-label="تحريك للأسفل"
                            className="p-1.5 rounded bg-black/5 hover:bg-black/10 text-[#111111] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteService(index)}
                            aria-label="حذف الخدمة"
                            className="p-1.5 rounded bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <label className="text-[11px] text-[#111111]/65 block">اسم الخدمة</label>
                          <input
                            type="text"
                            value={service.name}
                            onChange={(e) => handleUpdateService(index, { name: e.target.value })}
                            className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] text-[#111111]/65 block">التصنيف</label>
                          <select
                            value={service.category}
                            onChange={(e) => {
                              const cat = e.target.value as ServiceCategory;
                              handleUpdateService(index, {
                                category: cat,
                                categoryLabel: CATEGORY_LABELS[cat],
                              });
                            }}
                            className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                          >
                            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                              <option key={key} value={key}>
                                {label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] text-[#111111]/65 block">المدة</label>
                          <input
                            type="text"
                            value={service.duration}
                            onChange={(e) =>
                              handleUpdateService(index, { duration: e.target.value })
                            }
                            className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                        <div className="space-y-1">
                          <label className="text-[11px] text-[#111111]/65 block">نوع التسعير</label>
                          <select
                            value={service.priceMode}
                            onChange={(e) =>
                              handleUpdateService(index, {
                                priceMode: e.target.value as "fixed" | "consultation",
                              })
                            }
                            className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                          >
                            <option value="fixed">سعر محدد بالليرة اللبنانية (L.L.)</option>
                            <option value="consultation">تسمية مخصصة / حسب الاستشارة</option>
                          </select>
                        </div>

                        {service.priceMode === "fixed" ? (
                          <div className="sm:col-span-2 space-y-1">
                            <label className="text-[11px] text-[#111111]/65 block">
                              السعر بالليرة اللبنانية (L.L.)
                            </label>
                            <div
                              dir="ltr"
                              className="flex items-center bg-[#FFFFFF] border border-black/15 focus-within:border-[#D4AF37] rounded-lg overflow-hidden"
                            >
                              <input
                                type="text"
                                inputMode="numeric"
                                value={extractLbpEditableValue(service.priceLbp)}
                                onChange={(e) =>
                                  handleUpdateService(index, {
                                    priceLbp: formatLbpPrice(e.target.value),
                                  })
                                }
                                placeholder="500,000"
                                className="w-full px-3 py-2 text-sm font-mono bg-transparent text-[#111111] focus:outline-none"
                              />
                              <span className="px-3 py-2 text-xs font-mono font-semibold text-[#9E7711] bg-black/5 border-l border-black/10 shrink-0">
                                L.L.
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="sm:col-span-2 space-y-1">
                            <label className="text-[11px] text-[#111111]/65 block">
                              النص المعروض للسعر
                            </label>
                            <input
                              type="text"
                              value={service.consultationLabel}
                              onChange={(e) =>
                                handleUpdateService(index, { consultationLabel: e.target.value })
                              }
                              className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                            />
                          </div>
                        )}

                        <div className="space-y-1">
                          <label className="text-[11px] text-[#111111]/65 block">
                            صورة البطاقة (اختياري)
                          </label>
                          <select
                            value={service.featuredImage || ""}
                            onChange={(e) =>
                              handleUpdateService(index, {
                                featuredImage: e.target.value || undefined,
                              })
                            }
                            className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                          >
                            <option value="">بدون بطاقة صورة</option>
                            {UPLOADED_PHOTO_ASSETS.map((asset) => (
                              <option key={asset.path} value={asset.path}>
                                {asset.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] text-[#111111]/65 block">الوصف</label>
                        <textarea
                          rows={2}
                          value={service.description}
                          onChange={(e) =>
                            handleUpdateService(index, { description: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Combo Packages Editor */}
                <div className="mt-8 pt-6 border-t border-black/10 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-serif text-lg font-bold text-[#111111]">
                        باقات الكومبو والتوفير ({(draft.combos || []).length})
                      </h2>
                      <p className="text-xs text-[#111111]/60 mt-0.5">
                        الباقات المخفّضة بالليرة اللبنانية (L.L.) التي تظهر في القائمة وحاسبة التسعيرة.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddCombo}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-xs rounded-lg transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>إضافة باقة جديدة</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {(draft.combos || []).map((combo, idx) => (
                      <div
                        key={combo.id}
                        className="p-4 bg-[#FAF8F3] border border-[#D4AF37]/30 rounded-xl space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#8A650B]">
                            باقة #{idx + 1} · {combo.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteCombo(idx)}
                            aria-label="حذف الباقة"
                            className="p-1.5 rounded bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <input
                            type="text"
                            value={combo.name}
                            onChange={(e) => handleUpdateCombo(idx, { name: e.target.value })}
                            placeholder="اسم الباقة"
                            className="px-3 py-2 text-xs font-semibold bg-[#FFFFFF] border border-black/15 rounded-lg"
                          />
                          <input
                            type="text"
                            value={combo.badge}
                            onChange={(e) => handleUpdateCombo(idx, { badge: e.target.value })}
                            placeholder="وسم قصير (مثال: الأكثر طلباً)"
                            className="px-3 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg"
                          />
                          <input
                            type="text"
                            value={combo.duration}
                            onChange={(e) => handleUpdateCombo(idx, { duration: e.target.value })}
                            placeholder="المدة (مثال: 60 دقيقة)"
                            className="px-3 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div className="space-y-1">
                            <label className="text-[11px] text-[#111111]/65 block">
                              السعر قبل الخصم (L.L.)
                            </label>
                            <input
                              type="text"
                              dir="ltr"
                              value={extractLbpEditableValue(combo.regularPriceLbp)}
                              onChange={(e) =>
                                handleUpdateCombo(idx, {
                                  regularPriceLbp: formatLbpPrice(e.target.value),
                                })
                              }
                              className="w-full px-3 py-2 text-xs font-mono bg-[#FFFFFF] border border-black/15 rounded-lg"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[11px] text-[#111111]/65 block">
                              سعر الباقة المخفّض (L.L.)
                            </label>
                            <input
                              type="text"
                              dir="ltr"
                              value={extractLbpEditableValue(combo.comboPriceLbp)}
                              onChange={(e) =>
                                handleUpdateCombo(idx, {
                                  comboPriceLbp: formatLbpPrice(e.target.value),
                                })
                              }
                              className="w-full px-3 py-2 text-xs font-mono bg-[#FFFFFF] border border-black/15 rounded-lg"
                            />
                          </div>
                        </div>

                        <textarea
                          rows={2}
                          value={combo.description}
                          onChange={(e) =>
                            handleUpdateCombo(idx, { description: e.target.value })
                          }
                          placeholder="وصف الباقة"
                          className="w-full px-3 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg"
                        />

                        <textarea
                          rows={2}
                          value={combo.includedItems.join("\n")}
                          onChange={(e) =>
                            handleUpdateCombo(idx, {
                              includedItems: e.target.value
                                .split("\n")
                                .map((l) => l.trim())
                                .filter(Boolean),
                            })
                          }
                          placeholder="محتويات الباقة (سطر لكل ميزة)"
                          className="w-full px-3 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Barber Tools & Gallery Manager */}
            {activeTab === "tools_gallery" && (
              <div className="space-y-8">
                {/* 4 Barber Tools */}
                <div className="p-6 bg-[#FFFFFF] border border-black/10 rounded-2xl space-y-4">
                  <h2 className="font-serif text-lg font-bold text-[#111111]">
                    أدوات الحلاقة والعناية الاحترافية (4 بطاقات)
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {draft.tools.map((tool, index) => (
                      <div
                        key={tool.id}
                        className="p-4 bg-[#FFFFFF] border border-black/10 rounded-xl space-y-3"
                      >
                        <div className="grid grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            value={tool.title}
                            onChange={(e) => handleUpdateTool(index, { title: e.target.value })}
                            className="px-3 py-2 text-xs font-semibold bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                            placeholder="العنوان"
                          />
                          <input
                            type="text"
                            value={tool.specLabel}
                            onChange={(e) =>
                              handleUpdateTool(index, { specLabel: e.target.value })
                            }
                            className="px-3 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg text-[#9E7711]"
                            placeholder="الميزة المختصرة"
                          />
                        </div>
                        <input
                          type="text"
                          value={tool.subtitle}
                          onChange={(e) => handleUpdateTool(index, { subtitle: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]/70"
                          placeholder="العنوان الفرعي"
                        />
                        <textarea
                          rows={2}
                          value={tool.description}
                          onChange={(e) =>
                            handleUpdateTool(index, { description: e.target.value })
                          }
                          placeholder="وصف الأداة"
                          className="w-full px-3 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Gallery Items + Image Upload/URL */}
                <div className="p-6 bg-[#FFFFFF] border border-black/10 rounded-2xl space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="font-serif text-lg font-bold text-[#111111]">
                        معرض أعمال {draft.business.handle} ({draft.gallery.length})
                      </h2>
                      <p className="text-xs text-[#111111]/60 mt-0.5">
                        يمكنك اختيار صورة جاهزة، لصق رابط صورة، أو رفع صورة جديدة من جهازك.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddGalleryItem}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-xs rounded-lg transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>إضافة صورة للمعرض</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {draft.gallery.map((item, index) => (
                      <div
                        key={item.id}
                        className="p-4 bg-[#FFFFFF] border border-black/10 rounded-xl grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
                      >
                        <div className="md:col-span-2 flex items-center gap-3">
                          <div className="aspect-[4/5] w-16 rounded-lg overflow-hidden bg-[#FFFFFF] border border-black/10 shrink-0">
                            <img
                              src={sanitizeImageSrc(item.image)}
                              alt={item.title}
                              className="w-full h-full object-cover object-top"
                            />
                          </div>
                          <label className="inline-flex items-center gap-1 px-2.5 py-2 text-[11px] font-semibold bg-[#FFFFFF] hover:bg-[#D4AF37] text-[#111111] hover:text-[#0A0A0A] border border-black/15 rounded-lg cursor-pointer transition-colors">
                            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {uploadingTarget === item.id ? "رفع..." : "رفع"}
                            </span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              className="hidden"
                              onChange={(e) =>
                                handleImageFileChange(
                                  item.id,
                                  e.target.files?.[0],
                                  (url) => handleUpdateGalleryItem(index, { image: url })
                                )
                              }
                            />
                          </label>
                        </div>

                        <div className="md:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) =>
                              handleUpdateGalleryItem(index, { title: e.target.value })
                            }
                            className="px-3 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                            placeholder="عنوان الصورة"
                          />
                          <input
                            type="text"
                            value={item.category}
                            onChange={(e) =>
                              handleUpdateGalleryItem(index, { category: e.target.value })
                            }
                            className="px-3 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg text-[#9E7711]"
                            placeholder="التصنيف"
                          />
                          <input
                            type="text"
                            dir="ltr"
                            value={item.image}
                            onChange={(e) =>
                              handleUpdateGalleryItem(index, { image: e.target.value })
                            }
                            className="px-3 py-2 text-xs font-mono bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                            placeholder="مسار الصورة أو رابطها"
                          />
                          <input
                            type="text"
                            value={item.caption}
                            onChange={(e) =>
                              handleUpdateGalleryItem(index, { caption: e.target.value })
                            }
                            className="px-3 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                            placeholder="الوصف المختصر"
                          />
                          <select
                            aria-label="فئة تصفية المعرض"
                            value={item.filterCategory || "salon"}
                            onChange={(e) =>
                              handleUpdateGalleryItem(index, {
                                filterCategory: e.target.value as ServiceCategory | "salon",
                              })
                            }
                            className="px-3 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                          >
                            <option value="fades">تدريج وتصفيف</option>
                            <option value="beard">العناية باللحية</option>
                            <option value="classic">قصات كلاسيكية</option>
                            <option value="shaves">المنشفة الساخنة والعرسان</option>
                            <option value="salon">أجواء الصالون</option>
                          </select>
                          <input
                            type="text"
                            value={item.styleNote || ""}
                            onChange={(e) =>
                              handleUpdateGalleryItem(index, { styleNote: e.target.value })
                            }
                            className="px-3 py-2 text-xs bg-[#FAF8F3] border border-[#D4AF37]/30 rounded-lg text-[#111111]"
                            placeholder="ملاحظة الستايل للعميل (واتساب)"
                          />
                        </div>

                        <div className="md:col-span-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleDeleteGalleryItem(index)}
                            aria-label="حذف الصورة"
                            className="p-2 rounded bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Before & After Comparison Pairs Editor */}
                <div className="p-6 bg-[#FFFFFF] border border-black/10 rounded-2xl space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="font-serif text-lg font-bold text-[#111111]">
                        مقارنات قبل وبعد ({(draft.beforeAfter || []).length})
                      </h2>
                      <p className="text-xs text-[#111111]/60 mt-0.5">
                        الصور المتطابقة في شريط المقارنة التفاعلي داخل قسم المعرض.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddBeforeAfter}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-xs rounded-lg transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>إضافة مقارنة قبل/بعد</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {(draft.beforeAfter || []).map((pair, idx) => (
                      <div
                        key={pair.id}
                        className="p-4 bg-[#FAF8F3] border border-[#D4AF37]/30 rounded-xl space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#8A650B]">
                            مقارنة #{idx + 1} · {pair.title}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteBeforeAfter(idx)}
                            aria-label="حذف المقارنة"
                            className="p-1.5 rounded bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <input
                            type="text"
                            value={pair.title}
                            onChange={(e) =>
                              handleUpdateBeforeAfter(idx, { title: e.target.value })
                            }
                            placeholder="عنوان المقارنة"
                            className="px-3 py-2 text-xs font-semibold bg-[#FFFFFF] border border-black/15 rounded-lg"
                          />
                          <select
                            value={pair.category}
                            onChange={(e) => {
                              const cat = e.target.value as ServiceCategory;
                              handleUpdateBeforeAfter(idx, {
                                category: cat,
                                categoryLabel: CATEGORY_LABELS[cat],
                              });
                            }}
                            className="px-3 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg"
                          >
                            {Object.entries(CATEGORY_LABELS).map(([k, lbl]) => (
                              <option key={k} value={k}>
                                {lbl}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={pair.subtitle}
                            onChange={(e) =>
                              handleUpdateBeforeAfter(idx, { subtitle: e.target.value })
                            }
                            placeholder="عنوان فرعي"
                            className="px-3 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg"
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            dir="ltr"
                            value={pair.beforeImage}
                            onChange={(e) =>
                              handleUpdateBeforeAfter(idx, { beforeImage: e.target.value })
                            }
                            placeholder="مسار صورة قبل"
                            className="px-3 py-2 text-xs font-mono bg-[#FFFFFF] border border-black/15 rounded-lg"
                          />
                          <input
                            type="text"
                            dir="ltr"
                            value={pair.afterImage}
                            onChange={(e) =>
                              handleUpdateBeforeAfter(idx, { afterImage: e.target.value })
                            }
                            placeholder="مسار صورة بعد"
                            className="px-3 py-2 text-xs font-mono bg-[#FFFFFF] border border-black/15 rounded-lg"
                          />
                        </div>
                        <input
                          type="text"
                          value={pair.styleNote}
                          onChange={(e) =>
                            handleUpdateBeforeAfter(idx, { styleNote: e.target.value })
                          }
                          placeholder="ملاحظة الستايل للعميل"
                          className="w-full px-3 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* 6 Before/After Style Presets Editor */}
                <div className="p-6 bg-[#FFFFFF] border border-black/10 rounded-2xl space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-serif text-lg font-bold text-[#111111]">
                        شريط الستايلات التفاعلية قبل وبعد ({resolvedStylePresets.length})
                      </h2>
                      <p className="text-xs text-[#111111]/60 mt-0.5">
                        عدّل الستايلات الستة التي تظهر أسفل إطار المقارنة التفاعلي (الاسم، الصورة، وملاحظة الستايل).
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetStylePresets}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FAF8F3] hover:bg-[#FBF6E6] text-[#7D5B07] border border-[#D4AF37]/40 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>استعادة الستايلات الافتراضية</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleAddStylePreset}
                        disabled={resolvedStylePresets.length >= 12}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-xs rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                        <span>إضافة ستايل</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {resolvedStylePresets.map((preset, idx) => (
                      <div
                        key={preset.id}
                        className="p-4 bg-[#FAF8F3] border border-[#D4AF37]/30 rounded-xl space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={sanitizeImageSrc(preset.thumb || preset.afterImage)}
                              alt={preset.shortLabel}
                              className="w-10 h-10 rounded-lg object-cover object-top border border-[#D4AF37]/50 shrink-0"
                            />
                            <div>
                              <p className="text-xs font-bold text-[#8A650B]">
                                ستايل #{idx + 1} · {preset.shortLabel}
                              </p>
                              <label className="inline-flex items-center gap-1.5 text-[11px] text-[#111111]/70 mt-0.5 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={Boolean(preset.isRealPair)}
                                  onChange={(e) =>
                                    handleUpdateStylePreset(idx, { isRealPair: e.target.checked })
                                  }
                                  className="accent-[#D4AF37]"
                                />
                                <span>زوج حقيقي قبل/بعد</span>
                              </label>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleMoveStylePreset(idx, -1)}
                              disabled={idx === 0}
                              aria-label="تحريك للأعلى"
                              className="p-1.5 rounded bg-black/5 hover:bg-black/10 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveStylePreset(idx, 1)}
                              disabled={idx === resolvedStylePresets.length - 1}
                              aria-label="تحريك للأسفل"
                              className="p-1.5 rounded bg-black/5 hover:bg-black/10 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteStylePreset(idx)}
                              disabled={resolvedStylePresets.length <= 1}
                              aria-label="حذف الستايل"
                              className="p-1.5 rounded bg-red-50 hover:bg-red-100 text-red-600 disabled:opacity-30 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <input
                            type="text"
                            maxLength={40}
                            value={preset.shortLabel}
                            onChange={(e) =>
                              handleUpdateStylePreset(idx, { shortLabel: e.target.value })
                            }
                            placeholder="الاسم المختصر (مثال: فيد ناعم)"
                            className="px-3 py-2 text-xs font-semibold bg-[#FFFFFF] border border-black/15 rounded-lg"
                          />
                          <input
                            type="text"
                            maxLength={60}
                            value={preset.categoryLabel}
                            onChange={(e) =>
                              handleUpdateStylePreset(idx, { categoryLabel: e.target.value })
                            }
                            placeholder="التصنيف"
                            className="px-3 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg"
                          />
                          <input
                            type="text"
                            maxLength={120}
                            value={preset.title}
                            onChange={(e) =>
                              handleUpdateStylePreset(idx, { title: e.target.value })
                            }
                            placeholder="عنوان الستايل"
                            className="px-3 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            maxLength={180}
                            value={preset.subtitle}
                            onChange={(e) =>
                              handleUpdateStylePreset(idx, { subtitle: e.target.value })
                            }
                            placeholder="وصف فرعي مختصر"
                            className="px-3 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg"
                          />
                          <input
                            type="text"
                            maxLength={360}
                            value={preset.styleNote}
                            onChange={(e) =>
                              handleUpdateStylePreset(idx, { styleNote: e.target.value })
                            }
                            placeholder="ملاحظة الستايل للعميل"
                            className="px-3 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <input
                            type="text"
                            dir="ltr"
                            value={preset.thumb}
                            onChange={(e) =>
                              handleUpdateStylePreset(idx, { thumb: e.target.value })
                            }
                            placeholder="رابط الصورة المصغّرة"
                            className="px-3 py-2 text-xs font-mono bg-[#FFFFFF] border border-black/15 rounded-lg"
                          />
                          <input
                            type="text"
                            dir="ltr"
                            value={preset.afterImage}
                            onChange={(e) =>
                              handleUpdateStylePreset(idx, { afterImage: e.target.value })
                            }
                            placeholder="رابط صورة بعد / المرجع"
                            className="px-3 py-2 text-xs font-mono bg-[#FFFFFF] border border-black/15 rounded-lg"
                          />
                          <input
                            type="text"
                            dir="ltr"
                            value={preset.sampleBeforeImage || ""}
                            onChange={(e) =>
                              handleUpdateStylePreset(idx, {
                                sampleBeforeImage: e.target.value || undefined,
                              })
                            }
                            placeholder="رابط صورة قبل (اختياري)"
                            className="px-3 py-2 text-xs font-mono bg-[#FFFFFF] border border-black/15 rounded-lg"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: FAQs Manager */}
            {activeTab === "faqs" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs sm:text-sm text-[#111111]/70">
                      أضف أو عدّل أو أعد ترتيب الأسئلة الشائعة التي تظهر في قسم الأسئلة والأجوبة.
                    </p>
                    <p className="text-[11px] text-[#9E7711]">
                      يمكنك استخدام الرموز التلقائية داخل الإجابة:{" "}
                      <span dir="ltr" className="font-mono">
                        {"{cta} {phone} {hours} {schedule} {address} {plusCode}"}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddFaq}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-xs rounded-lg transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>إضافة سؤال جديد</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {draft.faqs.map((faq, index) => (
                    <div
                      key={faq.id}
                      className="p-4 sm:p-5 bg-[#FFFFFF] border border-black/10 rounded-xl space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-[#9E7711]">#{index + 1}</span>
                          <select
                            value={faq.category}
                            onChange={(e) => {
                              const cat = e.target.value as FaqCategoryId;
                              handleUpdateFaq(index, {
                                category: cat,
                                categoryLabel: FAQ_CATEGORY_LABELS[cat],
                              });
                            }}
                            className="px-2.5 py-1 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                          >
                            {Object.entries(FAQ_CATEGORY_LABELS).map(([k, lbl]) => (
                              <option key={k} value={k}>
                                {lbl}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleMoveFaq(index, -1)}
                            disabled={index === 0}
                            aria-label="تحريك للأعلى"
                            className="p-1.5 rounded bg-black/5 hover:bg-black/10 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveFaq(index, 1)}
                            disabled={index === draft.faqs.length - 1}
                            aria-label="تحريك للأسفل"
                            className="p-1.5 rounded bg-black/5 hover:bg-black/10 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteFaq(index)}
                            aria-label="حذف السؤال"
                            className="p-1.5 rounded bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <input
                        type="text"
                        value={faq.question}
                        onChange={(e) => handleUpdateFaq(index, { question: e.target.value })}
                        placeholder="نص السؤال"
                        className="w-full px-3 py-2 text-sm font-semibold bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                      />
                      <textarea
                        rows={2}
                        value={faq.answer}
                        onChange={(e) => handleUpdateFaq(index, { answer: e.target.value })}
                        placeholder="نص الإجابة"
                        className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 5: Appointment Requests & WhatsApp Bookings Manager */}
            {activeTab === "appointments" && (
              <div className="space-y-6">
                {/* Summary Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(
                    [
                      { key: "all", label: "إجمالي الطلبات", count: appointments.length },
                      {
                        key: "pending",
                        label: "قيد الانتظار",
                        count: appointments.filter((a) => a.status === "pending").length,
                      },
                      {
                        key: "confirmed",
                        label: "مؤكدة",
                        count: appointments.filter((a) => a.status === "confirmed").length,
                      },
                      {
                        key: "completed",
                        label: "مكتملة",
                        count: appointments.filter((a) => a.status === "completed").length,
                      },
                    ] as const
                  ).map((stat) => (
                    <button
                      key={stat.key}
                      type="button"
                      onClick={() => setApptFilter(stat.key)}
                      className={`p-4 rounded-xl border text-right transition-colors cursor-pointer ${
                        apptFilter === stat.key
                          ? "bg-[#FBF6E6] border-[#D4AF37]"
                          : "bg-[#FFFFFF] border-black/10 hover:border-[#D4AF37]/50"
                      }`}
                    >
                      <p className="text-[11px] text-[#111111]/65">{stat.label}</p>
                      <p className="text-2xl font-bold font-mono text-[#111111] mt-1">
                        {stat.count}
                      </p>
                    </button>
                  ))}
                </div>

                {/* Add New WhatsApp Appointment Request Form */}
                <form
                  onSubmit={handleAddAppointment}
                  className="p-5 sm:p-6 bg-[#FFFFFF] border border-black/10 rounded-2xl space-y-4"
                >
                  <div className="flex items-center gap-2">
                    <CalendarClock className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                    <h2 className="font-serif text-lg font-bold text-[#111111]">
                      تسجيل موعد أو طلب جديد من واتساب
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      value={newAppt.clientName}
                      onChange={(e) =>
                        setNewAppt((prev) => ({ ...prev, clientName: e.target.value }))
                      }
                      placeholder="اسم العميل *"
                      className="px-3 py-2 text-xs sm:text-sm bg-[#FFFFFF] border border-black/15 rounded-lg"
                    />
                    <input
                      type="text"
                      dir="ltr"
                      value={newAppt.phone}
                      onChange={(e) =>
                        setNewAppt((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      placeholder="+961 70 ..."
                      className="px-3 py-2 text-xs sm:text-sm font-mono bg-[#FFFFFF] border border-black/15 rounded-lg"
                    />
                    <select
                      value={newAppt.serviceName}
                      onChange={(e) =>
                        setNewAppt((prev) => ({ ...prev, serviceName: e.target.value }))
                      }
                      className="px-3 py-2 text-xs sm:text-sm bg-[#FFFFFF] border border-black/15 rounded-lg"
                    >
                      <option value="">اختر الخدمة المطلوبة...</option>
                      {(draft.combos || []).length > 0 && (
                        <optgroup label="الباقات المخفّضة">
                          {(draft.combos || []).map((c) => (
                            <option key={c.id} value={c.name}>
                              {c.name} ({c.comboPriceLbp})
                            </option>
                          ))}
                        </optgroup>
                      )}
                      <optgroup label="الخدمات الفردية">
                        {draft.services.map((s) => (
                          <option key={s.id} value={s.name}>
                            {s.name} ({s.priceLbp})
                          </option>
                        ))}
                      </optgroup>
                    </select>
                    <input
                      type="text"
                      value={newAppt.preferredDay}
                      onChange={(e) =>
                        setNewAppt((prev) => ({ ...prev, preferredDay: e.target.value }))
                      }
                      placeholder="اليوم (مثال: الجمعة)"
                      className="px-3 py-2 text-xs sm:text-sm bg-[#FFFFFF] border border-black/15 rounded-lg"
                    />
                    <input
                      type="text"
                      value={newAppt.preferredTime}
                      onChange={(e) =>
                        setNewAppt((prev) => ({ ...prev, preferredTime: e.target.value }))
                      }
                      placeholder="الساعة (مثال: 4:30 مساءً)"
                      className="px-3 py-2 text-xs sm:text-sm bg-[#FFFFFF] border border-black/15 rounded-lg"
                    />
                    <input
                      type="text"
                      value={newAppt.notes}
                      onChange={(e) =>
                        setNewAppt((prev) => ({ ...prev, notes: e.target.value }))
                      }
                      placeholder="ملاحظات إضافية"
                      className="px-3 py-2 text-xs sm:text-sm bg-[#FFFFFF] border border-black/15 rounded-lg"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={apptBusy}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-xs rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>{apptBusy ? "جاري الحفظ..." : "إضافة الموعد"}</span>
                  </button>
                </form>

                {/* Appointments Queue List */}
                <div className="p-5 sm:p-6 bg-[#FFFFFF] border border-black/10 rounded-2xl space-y-3">
                  {appointments
                    .filter((a) => apptFilter === "all" || a.status === apptFilter)
                    .length === 0 ? (
                    <p className="text-sm text-[#111111]/55 text-center py-6">
                      لا توجد مواعيد مسجّلة ضمن هذا التصنيف حالياً.
                    </p>
                  ) : (
                    appointments
                      .filter((a) => apptFilter === "all" || a.status === apptFilter)
                      .map((appt) => {
                        const normalizedPhone = normalizeLebaneseWhatsAppPhone(appt.phone);
                        const confirmWaUrl = buildAppointmentReplyWhatsAppUrl(
                          draft.business,
                          appt,
                          "confirm"
                        );
                        const rescheduleWaUrl = buildAppointmentReplyWhatsAppUrl(
                          draft.business,
                          appt,
                          "reschedule"
                        );
                        return (
                          <div
                            key={appt.id}
                            className="p-4 rounded-xl border border-black/10 flex flex-col md:flex-row md:items-center justify-between gap-3"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-bold text-[#111111]">
                                  {appt.clientName}
                                </span>
                                {appt.serviceName && (
                                  <span className="text-xs text-[#9E7711] font-semibold">
                                    · {appt.serviceName}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#111111]/65 flex flex-wrap gap-x-3 gap-y-1">
                                {appt.phone && (
                                  <span dir="ltr" className="font-mono">
                                    {appt.phone}
                                  </span>
                                )}
                                {appt.preferredDay && <span>اليوم: {appt.preferredDay}</span>}
                                {appt.preferredTime && <span>الوقت: {appt.preferredTime}</span>}
                              </p>
                              {appt.notes && (
                                <p className="text-xs text-[#111111]/75">{appt.notes}</p>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <select
                                aria-label="حالة الموعد"
                                value={appt.status}
                                onChange={(e) =>
                                  handleChangeApptStatus(
                                    appt.id,
                                    e.target.value as AppointmentRequestStatus
                                  )
                                }
                                className="px-2.5 py-1.5 text-xs font-semibold bg-[#FFFFFF] border border-black/15 rounded-lg"
                              >
                                {Object.entries(APPOINTMENT_STATUS_LABELS).map(([k, lbl]) => (
                                  <option key={k} value={k}>
                                    {lbl}
                                  </option>
                                ))}
                              </select>

                              {normalizedPhone && confirmWaUrl && (
                                <a
                                  href={confirmWaUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] rounded-lg text-xs font-bold transition-colors"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>تأكيد واتساب</span>
                                </a>
                              )}

                              {normalizedPhone && rescheduleWaUrl && (
                                <a
                                  href={rescheduleWaUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#FAF8F3] hover:bg-[#FBF6E6] border border-[#D4AF37]/40 text-[#7D5B07] rounded-lg text-xs font-semibold transition-colors"
                                >
                                  <span>اقتراح وقت</span>
                                </a>
                              )}

                              <button
                                type="button"
                                onClick={() => handleDeleteAppt(appt.id)}
                                aria-label="حذف الموعد"
                                className="p-1.5 rounded bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                  )}
                </div>
              </div>
            )}

            {/* Tab 6: Reviews Moderation & Export */}
            {activeTab === "reviews_export" && (
              <div className="space-y-6">
                {/* Pending Review Moderation Queue */}
                <div className="p-6 bg-[#FBF8EE] border border-[#D4AF37]/50 rounded-2xl space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-[#9E7711]" aria-hidden="true" />
                      <h2 className="font-serif text-lg font-bold text-[#111111]">
                        تقييمات بانتظار الاعتماد ({pendingReviews.length})
                      </h2>
                    </div>
                    <span className="text-xs text-[#111111]/65">
                      التقييمات الجديدة من الزوار لا تظهر للعامة إلا بعد موافقتك هنا
                    </span>
                  </div>

                  {pendingReviews.length === 0 ? (
                    <p className="text-xs sm:text-sm text-[#111111]/60 py-2">
                      لا توجد تقييمات جديدة بانتظار المراجعة حالياً.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {pendingReviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="p-4 bg-[#FFFFFF] border border-[#D4AF37]/30 rounded-xl space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="space-y-0.5">
                              <p className="text-sm font-bold text-[#111111]">
                                {rev.author} · {"★".repeat(rev.rating)}
                              </p>
                              <p className="text-[11px] text-[#111111]/55">{rev.source}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleModeratePendingReview(rev.id, "approve")}
                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] text-xs font-bold rounded-lg cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>اعتماد ونشر</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleModeratePendingReview(rev.id, "delete")}
                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold rounded-lg cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>رفض</span>
                              </button>
                            </div>
                          </div>
                          <p className="text-sm text-[#111111]/80">{rev.text}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Published & Hidden Reviews Manager */}
                <div className="p-6 bg-[#FFFFFF] border border-black/10 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="font-serif text-lg font-bold text-[#111111]">
                      تقييمات واقتباسات العملاء ({draft.reviews.length})
                    </h2>
                    <button
                      type="button"
                      onClick={handleAddReview}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-xs rounded-lg transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>إضافة تقييم</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {draft.reviews.map((rev, index) => {
                      const isHidden = rev.status === "hidden";
                      return (
                        <div
                          key={rev.id}
                          className={`p-4 border rounded-xl space-y-2.5 ${
                            isHidden
                              ? "bg-black/[0.025] border-black/10 opacity-75"
                              : "bg-[#FFFFFF] border-black/10"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="grid grid-cols-2 gap-2.5 flex-1">
                              <input
                                type="text"
                                value={rev.author}
                                onChange={(e) =>
                                  handleUpdateReview(index, { author: e.target.value })
                                }
                                className="px-3 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                                placeholder="اسم العميل"
                              />
                              <input
                                type="text"
                                value={rev.source}
                                onChange={(e) =>
                                  handleUpdateReview(index, { source: e.target.value })
                                }
                                className="px-3 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg text-[#9E7711]"
                                placeholder="المصدر"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateReview(index, {
                                  status: isHidden ? "approved" : "hidden",
                                })
                              }
                              title={isHidden ? "إظهار في الموقع" : "إخفاء مؤقتاً"}
                              className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                                isHidden
                                  ? "bg-black/10 text-[#111111]"
                                  : "bg-[#FBF6E6] text-[#8A650B] border border-[#D4AF37]/40"
                              }`}
                            >
                              {isHidden ? (
                                <>
                                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span className="hidden sm:inline">مخفي</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span className="hidden sm:inline">منشور</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteReview(index)}
                              aria-label="حذف التقييم"
                              className="p-2 rounded bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <textarea
                            rows={2}
                            value={rev.text}
                            onChange={(e) => handleUpdateReview(index, { text: e.target.value })}
                            className="w-full px-3 py-2 text-xs bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="p-6 bg-[#FFFFFF] border border-[#D4AF37]/40 rounded-2xl space-y-3">
                  <h3 className="font-serif text-base font-bold text-[#111111]">
                    نسخ احتياطي لملف الإعدادات
                  </h3>
                  <p className="text-xs text-[#111111]/70 leading-relaxed">
                    جميع التغييرات تُحفظ على الخادم فور الضغط على «حفظ التغييرات»، ويمكنك أيضاً نسخ
                    ملف الإعدادات بصيغة TypeScript لحفظ نسخة احتياطية.
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyExport}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-xs rounded-lg transition-colors cursor-pointer"
                  >
                    {copiedExport ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>تم نسخ الإعدادات!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>نسخ ملف الإعدادات</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

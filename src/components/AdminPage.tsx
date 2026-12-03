import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  Copy,
  KeyRound,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Scissors,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import {
  BarberSiteConfig,
  CATEGORY_LABELS,
  ClientReview,
  extractLbpEditableValue,
  formatLbpPrice,
  MenuItem,
  sanitizeImageSrc,
  ServiceCategory,
  ShowcaseItem,
  UPLOADED_PHOTO_ASSETS,
} from "../config/barberConfig";
import { useBarberConfig } from "../context/BarberConfigContext";

type AdminTab = "business" | "services" | "tools_gallery" | "reviews_export";

export default function AdminPage() {
  const {
    config,
    navigateTo,
    adminStatus,
    loginAdmin,
    claimAdmin,
    logoutAdmin,
    saveConfigToServer,
    resetConfigOnServer,
    uploadAdminImage,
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
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setDraft(config);
  }, [config]);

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
      caption: "قصة حديثة وتصفيف دقيق في جدرا.",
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
    };
    setDraft((prev) => ({
      ...prev,
      reviews: [newRev, ...prev.reviews],
    }));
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
              <p dir="ltr" className="text-[11px] font-mono text-[#9E7711] mt-1 text-right">
                {config.business.handle} · /admin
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
                        placeholder="Username"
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
                        placeholder="Password"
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
                <div className="flex items-center gap-2 text-xs text-[#9E7711] font-medium">
                  <ShieldCheck className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                  <span>جلسة إدارة نشطة · {adminStatus.username}</span>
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

            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center gap-2 p-1.5 bg-[#FFFFFF] border border-black/10 rounded-xl w-fit">
              {(
                [
                  { id: "business", label: "1. بيانات الصالون" },
                  { id: "services", label: `2. الخدمات والأسعار (${draft.services.length})` },
                  { id: "tools_gallery", label: "3. الأدوات والمعرض" },
                  { id: "reviews_export", label: "4. التقييمات والتصدير" },
                ] as { id: AdminTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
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
                    <label className="text-xs text-[#111111]/70 block">الشعار النصي (Tagline)</label>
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
                    <label className="text-xs text-[#111111]/70 block">رمز الموقع (Plus Code)</label>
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
                      نص أزرار التواصل الرئيسي (CTA)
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

                {/* 3D Scene Photos & Logo Manager */}
                <div className="pt-4 border-t border-black/10 space-y-3">
                  <p className="text-xs font-semibold text-[#9E7711]">
                    صور الجولة ثلاثية الأبعاد والشعار
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {(
                      [
                        { key: "storefrontExterior", label: "صورة الواجهة الخارجية (3D)" },
                        { key: "salonInterior", label: "صورة الصالون الداخلية (3D)" },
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
                          dir="ltr"
                          value={tool.subtitle}
                          onChange={(e) => handleUpdateTool(index, { subtitle: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs font-mono bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111]/70"
                          placeholder="Subtitle"
                        />
                        <textarea
                          rows={2}
                          value={tool.description}
                          onChange={(e) =>
                            handleUpdateTool(index, { description: e.target.value })
                          }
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
              </div>
            )}

            {/* Tab 4: Reviews & Export */}
            {activeTab === "reviews_export" && (
              <div className="space-y-6">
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
                    {draft.reviews.map((rev, index) => (
                      <div
                        key={rev.id}
                        className="p-4 bg-[#FFFFFF] border border-black/10 rounded-xl space-y-2.5"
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
                    ))}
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

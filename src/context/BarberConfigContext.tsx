import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import {
  AppointmentRequest,
  AppointmentRequestStatus,
  BarberSiteConfig,
  ClientReview,
  DEFAULT_BARBER_CONFIG,
  DEFAULT_BEFORE_AFTER,
  DEFAULT_COMBOS,
  DEFAULT_FAQS,
  DEFAULT_HERO_HIGHLIGHTS,
  DEFAULT_STYLE_PRESETS,
  DEFAULT_WORKING_DAYS,
  formatLbpPrice,
  MenuItem,
} from "../config/barberConfig";
import { auth, BOOTSTRAP_ADMIN_EMAIL, googleProvider, testFirestoreConnection } from "../lib/firebase";
import {
  createFirestoreAppointmentAdmin,
  deleteFirestoreAppointmentAdmin,
  fetchAllFirestoreReviewsAdmin,
  fetchApprovedFirestoreReviews,
  fetchFirestoreAppointmentsAdmin,
  fetchFirestoreSiteConfig,
  moderateFirestoreReview,
  saveFirestoreSiteConfig,
  submitGuestAppointmentToFirestore,
  submitGuestReviewToFirestore,
  updateFirestoreAppointmentAdmin,
} from "../lib/firestoreStore";

const CONFIG_STORAGE_KEY = "ahmad_hassan_site_config_v2";

export type AppRoute = "/" | "/admin";

export interface AdminAuthStatus {
  loading: boolean;
  configured: boolean;
  source: "env" | "claimed" | "unclaimed" | "firebase";
  authenticated: boolean;
  username: string | null;
  cloudConnected: boolean;
  cloudMode: boolean;
}

interface BarberConfigContextValue {
  config: BarberSiteConfig;
  setConfig: React.Dispatch<React.SetStateAction<BarberSiteConfig>>;
  route: AppRoute;
  navigateTo: (path: AppRoute) => void;
  adminStatus: AdminAuthStatus;
  firebaseUser: User | null;
  isCloudAdmin: boolean;
  refreshAdminStatus: (tokenOverride?: string | null) => Promise<void>;
  loginAdmin: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginAdminWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  claimAdmin: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => Promise<void>;
  saveConfigToServer: (
    nextConfig?: BarberSiteConfig
  ) => Promise<{ ok: boolean; error?: string }>;
  resetConfigOnServer: () => Promise<{ ok: boolean; error?: string }>;
  uploadAdminImage: (
    file: File
  ) => Promise<{ ok: boolean; url?: string; error?: string }>;
  fetchAdminFullConfig: () => Promise<BarberSiteConfig | null>;
  fetchPendingReviews: () => Promise<ClientReview[]>;
  moderateReview: (
    reviewId: string,
    action: "approve" | "hide" | "delete"
  ) => Promise<{
    ok: boolean;
    pending?: ClientReview[];
    approvedReview?: ClientReview | null;
    persistedToConfig?: boolean;
    error?: string;
  }>;
  fetchAppointments: () => Promise<AppointmentRequest[]>;
  createAppointment: (
    payload: Omit<AppointmentRequest, "id" | "createdAt">
  ) => Promise<{ ok: boolean; appointments?: AppointmentRequest[]; error?: string }>;
  updateAppointment: (
    id: string,
    patch: Partial<Pick<AppointmentRequest, "status" | "preferredDay" | "preferredTime" | "notes" | "serviceName">>
  ) => Promise<{ ok: boolean; appointments?: AppointmentRequest[]; error?: string }>;
  deleteAppointment: (
    id: string
  ) => Promise<{ ok: boolean; appointments?: AppointmentRequest[]; error?: string }>;
  submitBookingRequest: (
    payload: Omit<AppointmentRequest, "id" | "createdAt" | "status">
  ) => Promise<{ ok: boolean; id?: string; error?: string }>;
  addReview: (review: ClientReview) => Promise<{ ok: boolean; pendingModeration?: boolean; error?: string }>;
  hasCustomChanges: boolean;
}

const BarberConfigContext = createContext<BarberConfigContextValue | null>(null);

function normalizeRoute(pathname: string): AppRoute {
  return pathname.replace(/\/+$/, "") === "/admin" ? "/admin" : "/";
}

function normalizeServiceItem(raw: MenuItem & { priceUsd?: string }): MenuItem {
  const { priceUsd: _droppedUsd, ...rest } = raw;
  const formattedLbp = formatLbpPrice(rest.priceLbp || "") || "0 L.L.";
  return {
    ...rest,
    priceLbp: formattedLbp,
  };
}

function mergeWithDefaults(partial: Partial<BarberSiteConfig> | null): BarberSiteConfig {
  if (!partial) return DEFAULT_BARBER_CONFIG;
  const mergedBusiness = { ...DEFAULT_BARBER_CONFIG.business, ...(partial.business || {}) };
  if (mergedBusiness.bookingMessageTemplate === "مرحباً صالون أحمد حسن! أود حجز موعد حلاقة.") {
    mergedBusiness.bookingMessageTemplate = DEFAULT_BARBER_CONFIG.business.bookingMessageTemplate;
  }
  if (
    mergedBusiness.serviceBookingTemplate ===
    "مرحباً صالون أحمد حسن! أود حجز خدمة: {service} ({price})."
  ) {
    mergedBusiness.serviceBookingTemplate = DEFAULT_BARBER_CONFIG.business.serviceBookingTemplate;
  }
  if (!mergedBusiness.ctaLabel || !mergedBusiness.ctaLabel.trim()) {
    mergedBusiness.ctaLabel = DEFAULT_BARBER_CONFIG.business.ctaLabel;
  }
  if (mergedBusiness.hoursStatusText === "مفتوح يومياً طوال أيام الأسبوع") {
    mergedBusiness.hoursStatusText = DEFAULT_BARBER_CONFIG.business.hoursStatusText;
  }
  if (
    mergedBusiness.directionsUrl ===
    "https://maps.google.com/?q=JCH2%2B43,+Jadra,+Mount+Lebanon,+Lebanon"
  ) {
    mergedBusiness.directionsUrl = DEFAULT_BARBER_CONFIG.business.directionsUrl;
  }
  if (!mergedBusiness.mapEmbedUrl || mergedBusiness.mapEmbedUrl.includes("Jadra%20Beach")) {
    mergedBusiness.mapEmbedUrl = DEFAULT_BARBER_CONFIG.business.mapEmbedUrl;
  }

  const upgradedTools =
    Array.isArray(partial.tools) && partial.tools.length > 0
      ? partial.tools.map((t) => {
          const def = DEFAULT_BARBER_CONFIG.tools.find((dt) => dt.id === t.id);
          if (!def) return t;
          const hasEnglishSubtitle =
            t.subtitle === "Clippers & Trimmers" ||
            t.subtitle === "Precision Shears" ||
            t.subtitle === "Straight Razor" ||
            t.subtitle === "Pomade, Clay & Styling";
          return hasEnglishSubtitle ? def : t;
        })
      : DEFAULT_BARBER_CONFIG.tools;

  const legacyServicePrices: Record<string, string> = {
    "junior-cut": "540,000 L.L.",
    "modern-fade": "630,000 L.L.",
    "hair-styling": "450,000 L.L.",
    "beard-sculpt": "360,000 L.L.",
    "beard-wax": "1,620,000 L.L.",
    "hot-towel-shave": "1,080,000 L.L.",
    "vip-full-ritual": "2,250,000 L.L.",
  };

  const upgradedServices =
    Array.isArray(partial.services) && partial.services.length > 0
      ? partial.services.map((s) => {
          const normalized = normalizeServiceItem(s as MenuItem & { priceUsd?: string });
          const def = DEFAULT_BARBER_CONFIG.services.find((ds) => ds.id === normalized.id);
          if (!def) return normalized;
          if (
            normalized.name.includes("Fade & Taper") ||
            normalized.name.includes("VIP") ||
            normalized.description.includes("Skin Fade")
          ) {
            return { ...def, priceLbp: normalized.priceLbp };
          }
          if (legacyServicePrices[normalized.id] === normalized.priceLbp) {
            return def;
          }
          if (normalized.id === "protein-cut" && normalized.name === "قصة شعر مع معالجة بروتين") {
            return { ...normalized, name: def.name, description: def.description };
          }
          return normalized;
        })
      : DEFAULT_BARBER_CONFIG.services;

  const legacyComboPrices: Record<string, string[]> = {
    "combo-signature-trim": ["1,170,000 L.L.", "1,000,000 L.L."],
    "combo-hot-towel-duo": ["1,620,000 L.L.", "1,400,000 L.L."],
    "combo-royal-groom": ["2,250,000 L.L.", "2,700,000 L.L."],
  };

  const upgradedCombos =
    Array.isArray(partial.combos) && partial.combos.length > 0
      ? partial.combos.map((c) => {
          const def = DEFAULT_COMBOS.find((dc) => dc.id === c.id);
          if (!def) return c;
          if (legacyComboPrices[c.id]?.includes(c.comboPriceLbp)) {
            return def;
          }
          return c;
        })
      : DEFAULT_COMBOS;

  const upgradedHighlights =
    Array.isArray(partial.heroHighlights) && partial.heroHighlights.length > 0
      ? partial.heroHighlights.map((h) => {
          const def = DEFAULT_HERO_HIGHLIGHTS.find((dh) => dh.id === h.id);
          if (!def) return h;
          if (
            h.desc.includes("630,000 L.L.") ||
            h.desc.includes("360,000 L.L.")
          ) {
            return def;
          }
          return h;
        })
      : DEFAULT_HERO_HIGHLIGHTS;

  const upgradedFaqs =
    Array.isArray(partial.faqs) && partial.faqs.length > 0
      ? partial.faqs.map((f) => {
          const def = DEFAULT_FAQS.find((df) => df.id === f.id);
          if (!def) return f;
          if (
            f.id === "faq-kids-groom" &&
            (f.answer.includes("540,000 L.L.") || f.answer.includes("2,250,000 L.L."))
          ) {
            return def;
          }
          return f;
        })
      : DEFAULT_FAQS;

  const upgradedGallery =
    Array.isArray(partial.gallery) && partial.gallery.length > 0
      ? partial.gallery.map((g) => {
          const def = DEFAULT_BARBER_CONFIG.gallery.find((dg) => dg.id === g.id);
          return {
            ...g,
            filterCategory: g.filterCategory || def?.filterCategory || "salon",
            styleNote: g.styleNote || def?.styleNote || "",
          };
        })
      : DEFAULT_BARBER_CONFIG.gallery;

  const legacyPlaceholderAuthors = new Set([
    "كريم منصور",
    "هادي سليمان",
    "رامي خوري",
    "طارق ناصر",
  ]);
  const legacyPlaceholderIds = new Set(["rev-1", "rev-2", "rev-3", "rev-4"]);

  const upgradedReviews = (() => {
    if (!Array.isArray(partial.reviews) || partial.reviews.length === 0) {
      return DEFAULT_BARBER_CONFIG.reviews;
    }
    const hasLegacyPlaceholders = partial.reviews.some(
      (r) => legacyPlaceholderAuthors.has(r.author) || legacyPlaceholderIds.has(r.id)
    );
    if (!hasLegacyPlaceholders) {
      return partial.reviews;
    }
    const customReviews = partial.reviews.filter(
      (r) => !legacyPlaceholderAuthors.has(r.author) && !legacyPlaceholderIds.has(r.id)
    );
    const seenIds = new Set<string>();
    const combined: ClientReview[] = [];
    for (const rev of [...DEFAULT_BARBER_CONFIG.reviews, ...customReviews]) {
      if (!rev?.id || seenIds.has(rev.id)) continue;
      seenIds.add(rev.id);
      combined.push(rev);
    }
    return combined;
  })();

  return {
    business: mergedBusiness,
    brandImages: { ...DEFAULT_BARBER_CONFIG.brandImages, ...(partial.brandImages || {}) },
    heroHighlights: upgradedHighlights,
    workingDays:
      Array.isArray(partial.workingDays) && partial.workingDays.length > 0
        ? partial.workingDays
        : DEFAULT_WORKING_DAYS,
    faqs: upgradedFaqs,
    services: upgradedServices,
    combos: upgradedCombos,
    tools: upgradedTools,
    gallery: upgradedGallery,
    beforeAfter:
      Array.isArray(partial.beforeAfter) && partial.beforeAfter.length > 0
        ? partial.beforeAfter
        : DEFAULT_BEFORE_AFTER,
    stylePresets:
      Array.isArray(partial.stylePresets) && partial.stylePresets.length > 0
        ? partial.stylePresets
        : DEFAULT_STYLE_PRESETS,
    reviews: upgradedReviews,
  };
}

function loadCachedConfig(): BarberSiteConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_BARBER_CONFIG;
    return mergeWithDefaults(JSON.parse(raw) as Partial<BarberSiteConfig>);
  } catch {
    return DEFAULT_BARBER_CONFIG;
  }
}

function cacheConfigLocally(next: BarberSiteConfig) {
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

function formatArabicFirestoreError(error: unknown, fallback: string): string {
  const msg = error instanceof Error ? error.message : String(error || "");
  if (msg.includes("permission-denied") || msg.includes("insufficient permissions")) {
    return "تم رفض الصلاحية في السحابة. تأكد من تسجيل الدخول بحساب الإدارة المعتمد.";
  }
  if (msg.includes("offline") || msg.includes("network")) {
    return "تعذر الاتصال بالسحابة حالياً. تحقق من اتصال الإنترنت وحاول مجدداً.";
  }
  return fallback;
}

export function BarberConfigProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<BarberSiteConfig>(loadCachedConfig);
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== "undefined" ? normalizeRoute(window.location.pathname) : "/"
  );

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [cloudConnected, setCloudConnected] = useState(false);

  // Legacy admin session token held strictly in React memory
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminStatus, setAdminStatus] = useState<AdminAuthStatus>({
    loading: true,
    configured: true,
    source: "unclaimed",
    authenticated: false,
    username: null,
    cloudConnected: false,
    cloudMode: false,
  });

  const isCloudAdmin = Boolean(
    firebaseUser &&
      firebaseUser.emailVerified &&
      firebaseUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Track Firebase Auth session for cloud admin management
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      const verifiedAdmin = Boolean(
        user &&
          user.emailVerified &&
          user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()
      );
      if (verifiedAdmin) {
        setAdminStatus((prev) => ({
          ...prev,
          loading: false,
          authenticated: true,
          source: "firebase",
          username: user?.email || null,
          cloudMode: true,
        }));
      }
    });
    return () => unsubscribe();
  }, []);

  const navigateTo = (target: AppRoute) => {
    const current = normalizeRoute(window.location.pathname);
    if (current !== target) {
      window.history.pushState({}, "", target);
      setRoute(target);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Load persisted site config & approved reviews from Firestore first, then Express fallback
  useEffect(() => {
    let active = true;

    const loadInitialData = async () => {
      const online = await testFirestoreConnection();
      if (!active) return;
      setCloudConnected(online);
      setAdminStatus((prev) => ({ ...prev, cloudConnected: online }));

      let serverPartial: Partial<BarberSiteConfig> | null = null;
      let serverGuestReviews: ClientReview[] = [];

      try {
        const res = await fetch("/api/config");
        if (res.ok) {
          const data = await res.json();
          if (data.config) {
            serverPartial = data.config as Partial<BarberSiteConfig>;
          } else if (Array.isArray(data.guestReviews)) {
            serverGuestReviews = data.guestReviews as ClientReview[];
          }
        }
      } catch {
        // Offline or server unavailable; rely on cache/Firestore
      }

      let cloudPartial: Partial<BarberSiteConfig> | null = null;
      let cloudApprovedReviews: ClientReview[] = [];

      if (online) {
        const [cfg, revs] = await Promise.all([
          fetchFirestoreSiteConfig(),
          fetchApprovedFirestoreReviews(),
        ]);
        cloudPartial = cfg;
        cloudApprovedReviews = revs;
      }

      if (!active) return;

      const basePartial = cloudPartial || serverPartial;
      const merged = mergeWithDefaults(basePartial);

      // Combine approved cloud reviews + unique guest/default reviews
      if (cloudApprovedReviews.length > 0 || serverGuestReviews.length > 0) {
        const seenIds = new Set<string>();
        const combined: ClientReview[] = [];
        for (const rev of [
          ...cloudApprovedReviews,
          ...serverGuestReviews,
          ...merged.reviews,
        ]) {
          if (!rev?.id || seenIds.has(rev.id)) continue;
          seenIds.add(rev.id);
          combined.push(rev);
        }
        merged.reviews = combined;
      }

      setConfig(merged);
      cacheConfigLocally(merged);
    };

    loadInitialData();
    return () => {
      active = false;
    };
  }, []);

  const refreshAdminStatus = async (tokenOverride?: string | null) => {
    if (isCloudAdmin && firebaseUser) {
      setAdminStatus((prev) => ({
        ...prev,
        loading: false,
        configured: true,
        source: "firebase",
        authenticated: true,
        username: firebaseUser.email || null,
        cloudMode: true,
        cloudConnected,
      }));
      return;
    }

    const tokenToUse = tokenOverride !== undefined ? tokenOverride : adminToken;
    try {
      const res = await fetch("/api/admin/status", {
        headers: tokenToUse ? { Authorization: `Bearer ${tokenToUse}` } : undefined,
      });
      if (!res.ok) throw new Error("Status check failed");
      const data = await res.json();
      setAdminStatus((prev) => ({
        ...prev,
        loading: false,
        configured: Boolean(data.configured),
        source: data.source || "unclaimed",
        authenticated: Boolean(data.authenticated),
        username: data.username || null,
        cloudMode: false,
        cloudConnected,
      }));
      if (!data.authenticated && tokenToUse) {
        setAdminToken(null);
      }
    } catch {
      setAdminStatus((prev) => ({ ...prev, loading: false, cloudConnected }));
    }
  };

  useEffect(() => {
    refreshAdminStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cloudConnected]);

  const loginAdminWithGoogle = async (): Promise<{ ok: boolean; error?: string }> => {
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const user = credential.user;
      if (
        !user.emailVerified ||
        user.email?.toLowerCase() !== BOOTSTRAP_ADMIN_EMAIL.toLowerCase()
      ) {
        await signOut(auth);
        return {
          ok: false,
          error:
            "هذا الحساب غير مخوّل لإدارة السحابة. يرجى تسجيل الدخول بحساب الإدارة المعتمد فقط.",
        };
      }
      setFirebaseUser(user);
      setAdminStatus({
        loading: false,
        configured: true,
        source: "firebase",
        authenticated: true,
        username: user.email || null,
        cloudConnected: true,
        cloudMode: true,
      });
      return { ok: true };
    } catch (error) {
      const code = (error as { code?: string })?.code || "";
      if (code === "auth/popup-closed-by-user") {
        return { ok: false, error: "تم إغلاق نافذة تسجيل الدخول قبل الإكمال." };
      }
      return {
        ok: false,
        error: "تعذر تسجيل الدخول عبر جوجل حالياً. يمكنك المحاولة مجدداً أو استخدام الحساب المحلي.",
      };
    }
  };

  const loginAdmin = async (username: string, password: string) => {
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        return { ok: false, error: data.error || "بيانات الدخول غير صحيحة." };
      }
      setAdminToken(data.token);
      setAdminStatus((prev) => ({
        ...prev,
        loading: false,
        configured: true,
        authenticated: true,
        username: data.username || username,
        cloudMode: false,
      }));
      return { ok: true };
    } catch {
      return { ok: false, error: "تعذر الاتصال بالخادم لتسجيل الدخول." };
    }
  };

  const claimAdmin = async (username: string, password: string) => {
    try {
      const res = await fetch("/api/admin/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        return { ok: false, error: data.error || "تعذر إنشاء حساب الإدارة." };
      }
      setAdminToken(data.token);
      setAdminStatus({
        loading: false,
        configured: true,
        source: "claimed",
        authenticated: true,
        username: data.username || username,
        cloudConnected,
        cloudMode: false,
      });
      return { ok: true };
    } catch {
      return { ok: false, error: "تعذر الاتصال بالخادم أثناء تهيئة الحساب." };
    }
  };

  const logoutAdmin = async () => {
    const token = adminToken;
    setAdminToken(null);
    if (auth.currentUser) {
      try {
        await signOut(auth);
      } catch {
        // Ignore signOut error
      }
    }
    setFirebaseUser(null);
    setAdminStatus((prev) => ({
      ...prev,
      authenticated: false,
      username: null,
      cloudMode: false,
      source: prev.source === "firebase" ? "unclaimed" : prev.source,
    }));
    if (token) {
      try {
        await fetch("/api/admin/logout", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Ignore network errors on logout
      }
    }
  };

  const saveConfigToServer = async (nextConfig?: BarberSiteConfig) => {
    const targetConfig = nextConfig || config;

    if (isCloudAdmin) {
      try {
        await saveFirestoreSiteConfig(targetConfig);
        const savedMerged = mergeWithDefaults(targetConfig);
        setConfig(savedMerged);
        cacheConfigLocally(savedMerged);
        return { ok: true };
      } catch (error) {
        return {
          ok: false,
          error: formatArabicFirestoreError(error, "تعذر حفظ التغييرات في سحابة Firebase."),
        };
      }
    }

    if (!adminToken) {
      return { ok: false, error: "يرجى تسجيل الدخول كمسؤول لحفظ التغييرات." };
    }
    try {
      const res = await fetch("/api/config", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ config: targetConfig }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          await logoutAdmin();
        }
        return { ok: false, error: data.error || "تعذر حفظ التغييرات." };
      }
      const savedMerged = mergeWithDefaults(data.config || targetConfig);
      setConfig(savedMerged);
      cacheConfigLocally(savedMerged);
      return { ok: true };
    } catch {
      return { ok: false, error: "تعذر الاتصال بالخادم أثناء الحفظ." };
    }
  };

  const resetConfigOnServer = async () => {
    if (isCloudAdmin) {
      try {
        await saveFirestoreSiteConfig(DEFAULT_BARBER_CONFIG);
        setConfig(DEFAULT_BARBER_CONFIG);
        try {
          localStorage.removeItem(CONFIG_STORAGE_KEY);
        } catch {
          // Ignore storage errors
        }
        return { ok: true };
      } catch (error) {
        return {
          ok: false,
          error: formatArabicFirestoreError(error, "تعذر استعادة الإعدادات الافتراضية في السحابة."),
        };
      }
    }

    if (!adminToken) {
      return { ok: false, error: "يرجى تسجيل الدخول كمسؤول أولاً." };
    }
    try {
      const res = await fetch("/api/config/reset", {
        method: "POST",
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        return { ok: false, error: data.error || "تعذر استعادة الإعدادات." };
      }
      setConfig(DEFAULT_BARBER_CONFIG);
      try {
        localStorage.removeItem(CONFIG_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      return { ok: true };
    } catch {
      return { ok: false, error: "تعذر الاتصال بالخادم أثناء الاستعادة." };
    }
  };

  const uploadAdminImage = async (file: File) => {
    if (!adminToken && !isCloudAdmin) {
      return { ok: false, error: "يرجى تسجيل الدخول أولاً." };
    }
    if (!adminToken) {
      return {
        ok: false,
        error: "رفع الصور المحلية متاح عبر تسجيل الدخول المحلي؛ يمكنك استخدام روابط الصور الجاهزة مباشرة.",
      };
    }
    if (file.size > 5 * 1024 * 1024) {
      return { ok: false, error: "الحد الأقصى لحجم الصورة هو 5 ميجابايت." };
    }
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("File read failed"));
        reader.readAsDataURL(file);
      });
      const res = await fetch("/api/admin/upload-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ dataUrl, fileName: file.name }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        return { ok: false, error: data.error || "تعذر رفع الصورة." };
      }
      return { ok: true, url: data.url as string };
    } catch {
      return { ok: false, error: "حدث خطأ أثناء رفع الصورة." };
    }
  };

  const fetchAdminFullConfig = async (): Promise<BarberSiteConfig | null> => {
    if (isCloudAdmin) {
      const cfg = await fetchFirestoreSiteConfig();
      return cfg ? mergeWithDefaults(cfg) : config;
    }
    if (!adminToken) return null;
    try {
      const res = await fetch("/api/admin/config", {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data.config ? mergeWithDefaults(data.config) : DEFAULT_BARBER_CONFIG;
    } catch {
      return null;
    }
  };

  const fetchPendingReviews = async (): Promise<ClientReview[]> => {
    if (isCloudAdmin) {
      try {
        return await fetchAllFirestoreReviewsAdmin();
      } catch {
        return [];
      }
    }
    if (!adminToken) return [];
    try {
      const res = await fetch("/api/admin/reviews", {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data.pending) ? (data.pending as ClientReview[]) : [];
    } catch {
      return [];
    }
  };

  const moderateReview = async (
    reviewId: string,
    action: "approve" | "hide" | "delete"
  ) => {
    if (isCloudAdmin) {
      try {
        await moderateFirestoreReview(reviewId, action);
        const updatedList = await fetchAllFirestoreReviewsAdmin();
        const approvedTarget = updatedList.find((r) => r.id === reviewId) || null;
        if (action === "approve" && approvedTarget) {
          setConfig((prev) => {
            const exists = prev.reviews.some((r) => r.id === approvedTarget.id);
            const nextReviews = exists
              ? prev.reviews.map((r) => (r.id === approvedTarget.id ? approvedTarget : r))
              : [approvedTarget, ...prev.reviews];
            const next = { ...prev, reviews: nextReviews };
            cacheConfigLocally(next);
            return next;
          });
        } else if (action === "hide" || action === "delete") {
          setConfig((prev) => {
            const next = {
              ...prev,
              reviews: prev.reviews.filter((r) => r.id !== reviewId),
            };
            cacheConfigLocally(next);
            return next;
          });
        }
        return {
          ok: true,
          pending: updatedList,
          approvedReview: action === "approve" ? approvedTarget : null,
          persistedToConfig: true,
        };
      } catch (error) {
        return {
          ok: false,
          error: formatArabicFirestoreError(error, "تعذر تحديث حالة التقييم في السحابة."),
        };
      }
    }

    if (!adminToken) {
      return { ok: false, error: "يرجى تسجيل الدخول أولاً." };
    }
    try {
      const res = await fetch(`/api/admin/reviews/${encodeURIComponent(reviewId)}/moderate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || "تعذر تحديث حالة التقييم." };
      }
      if (action === "approve" && data.approvedReview) {
        setConfig((prev) => {
          const exists = prev.reviews.some((r) => r.id === data.approvedReview.id);
          const nextReviews = exists
            ? prev.reviews
            : [data.approvedReview as ClientReview, ...prev.reviews];
          return { ...prev, reviews: nextReviews };
        });
      }
      return {
        ok: true,
        pending: Array.isArray(data.pending) ? (data.pending as ClientReview[]) : [],
        approvedReview: (data.approvedReview as ClientReview) || null,
        persistedToConfig: Boolean(data.persistedToConfig),
      };
    } catch {
      return { ok: false, error: "تعذر الاتصال بالخادم." };
    }
  };

  const fetchAppointments = async (): Promise<AppointmentRequest[]> => {
    if (isCloudAdmin) {
      try {
        return await fetchFirestoreAppointmentsAdmin();
      } catch {
        return [];
      }
    }
    if (!adminToken) return [];
    try {
      const res = await fetch("/api/admin/appointments", {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data.appointments) ? (data.appointments as AppointmentRequest[]) : [];
    } catch {
      return [];
    }
  };

  const createAppointment = async (
    payload: Omit<AppointmentRequest, "id" | "createdAt">
  ) => {
    if (isCloudAdmin) {
      try {
        await createFirestoreAppointmentAdmin(payload);
        const list = await fetchFirestoreAppointmentsAdmin();
        return { ok: true, appointments: list };
      } catch (error) {
        return {
          ok: false,
          error: formatArabicFirestoreError(error, "تعذر إضافة الموعد في السحابة."),
        };
      }
    }

    if (!adminToken) {
      return { ok: false, error: "يرجى تسجيل الدخول أولاً." };
    }
    try {
      const res = await fetch("/api/admin/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || "تعذر إضافة الموعد." };
      }
      return {
        ok: true,
        appointments: Array.isArray(data.appointments)
          ? (data.appointments as AppointmentRequest[])
          : [],
      };
    } catch {
      return { ok: false, error: "تعذر الاتصال بالخادم." };
    }
  };

  const updateAppointment = async (
    id: string,
    patch: Partial<{
      status: AppointmentRequestStatus;
      preferredDay: string;
      preferredTime: string;
      notes: string;
      serviceName: string;
    }>
  ) => {
    if (isCloudAdmin) {
      try {
        await updateFirestoreAppointmentAdmin(id, patch);
        const list = await fetchFirestoreAppointmentsAdmin();
        return { ok: true, appointments: list };
      } catch (error) {
        return {
          ok: false,
          error: formatArabicFirestoreError(error, "تعذر تحديث الموعد في السحابة."),
        };
      }
    }

    if (!adminToken) {
      return { ok: false, error: "يرجى تسجيل الدخول أولاً." };
    }
    try {
      const res = await fetch(`/api/admin/appointments/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || "تعذر تحديث الموعد." };
      }
      return {
        ok: true,
        appointments: Array.isArray(data.appointments)
          ? (data.appointments as AppointmentRequest[])
          : [],
      };
    } catch {
      return { ok: false, error: "تعذر الاتصال بالخادم." };
    }
  };

  const deleteAppointment = async (id: string) => {
    if (isCloudAdmin) {
      try {
        await deleteFirestoreAppointmentAdmin(id);
        const list = await fetchFirestoreAppointmentsAdmin();
        return { ok: true, appointments: list };
      } catch (error) {
        return {
          ok: false,
          error: formatArabicFirestoreError(error, "تعذر حذف الموعد في السحابة."),
        };
      }
    }

    if (!adminToken) {
      return { ok: false, error: "يرجى تسجيل الدخول أولاً." };
    }
    try {
      const res = await fetch(`/api/admin/appointments/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || "تعذر حذف الموعد." };
      }
      return {
        ok: true,
        appointments: Array.isArray(data.appointments)
          ? (data.appointments as AppointmentRequest[])
          : [],
      };
    } catch {
      return { ok: false, error: "تعذر الاتصال بالخادم." };
    }
  };

  const submitBookingRequest = async (
    payload: Omit<AppointmentRequest, "id" | "createdAt" | "status">
  ): Promise<{ ok: boolean; id?: string; error?: string }> => {
    const cleanName = payload.clientName.trim();
    const cleanPhone = payload.phone.trim();
    if (!cleanName) {
      return { ok: false, error: "يرجى إدخال الاسم الكريم." };
    }
    if (cleanPhone.replace(/[^0-9]/g, "").length < 6) {
      return { ok: false, error: "يرجى إدخال رقم هاتف أو واتساب صالح." };
    }

    if (cloudConnected) {
      try {
        const id = await submitGuestAppointmentToFirestore({
          clientName: cleanName,
          phone: cleanPhone,
          serviceName: payload.serviceName.trim(),
          preferredDay: payload.preferredDay.trim(),
          preferredTime: payload.preferredTime.trim(),
          notes: payload.notes.trim(),
        });
        return { ok: true, id };
      } catch {
        // Fall through to Express rate-limited fallback endpoint
      }
    }

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: cleanName,
          phone: cleanPhone,
          serviceName: payload.serviceName.trim(),
          preferredDay: payload.preferredDay.trim(),
          preferredTime: payload.preferredTime.trim(),
          notes: payload.notes.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          ok: false,
          error: data.error || "تعذر إرسال طلب الموعد حالياً. يمكنك التواصل مباشرة عبر واتساب.",
        };
      }
      return { ok: true, id: data.id };
    } catch {
      return {
        ok: false,
        error: "تعذر الاتصال بالخادم. يرجى المحاولة مجدداً أو إرسال طلبك عبر واتساب.",
      };
    }
  };

  const addReview = async (review: ClientReview) => {
    if (cloudConnected) {
      try {
        await submitGuestReviewToFirestore({
          author: review.author,
          rating: review.rating,
          text: review.text,
          source: review.source,
        });
        return { ok: true, pendingModeration: true };
      } catch {
        // Fall through to legacy server endpoint if Firestore write fails
      }
    }
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: review.author,
          rating: review.rating,
          text: review.text,
          source: review.source,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || "تعذر إرسال التقييم." };
      }
      return { ok: true, pendingModeration: Boolean(data.pendingModeration) };
    } catch {
      return { ok: false, error: "تعذر الاتصال بالخادم أثناء إرسال التقييم." };
    }
  };

  const hasCustomChanges =
    JSON.stringify(config) !== JSON.stringify(DEFAULT_BARBER_CONFIG);

  return (
    <BarberConfigContext.Provider
      value={{
        config,
        setConfig,
        route,
        navigateTo,
        adminStatus,
        firebaseUser,
        isCloudAdmin,
        refreshAdminStatus,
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
        submitBookingRequest,
        addReview,
        hasCustomChanges,
      }}
    >
      {children}
    </BarberConfigContext.Provider>
  );
}

export function useBarberConfig(): BarberConfigContextValue {
  const ctx = useContext(BarberConfigContext);
  if (!ctx) {
    throw new Error("useBarberConfig must be used inside BarberConfigProvider");
  }
  return ctx;
}

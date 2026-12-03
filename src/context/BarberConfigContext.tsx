import React, { createContext, useContext, useEffect, useState } from "react";
import {
  BarberSiteConfig,
  ClientReview,
  DEFAULT_BARBER_CONFIG,
  formatLbpPrice,
  MenuItem,
} from "../config/barberConfig";

const CONFIG_STORAGE_KEY = "ahmad_hassan_site_config_v1";

export type AppRoute = "/" | "/admin";

export interface AdminAuthStatus {
  loading: boolean;
  configured: boolean;
  source: "env" | "claimed" | "unclaimed";
  authenticated: boolean;
  username: string | null;
}

interface BarberConfigContextValue {
  config: BarberSiteConfig;
  setConfig: React.Dispatch<React.SetStateAction<BarberSiteConfig>>;
  route: AppRoute;
  navigateTo: (path: AppRoute) => void;
  adminStatus: AdminAuthStatus;
  refreshAdminStatus: (tokenOverride?: string | null) => Promise<void>;
  loginAdmin: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  claimAdmin: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => Promise<void>;
  saveConfigToServer: (
    nextConfig?: BarberSiteConfig
  ) => Promise<{ ok: boolean; error?: string }>;
  resetConfigOnServer: () => Promise<{ ok: boolean; error?: string }>;
  uploadAdminImage: (
    file: File
  ) => Promise<{ ok: boolean; url?: string; error?: string }>;
  addReview: (review: ClientReview) => Promise<void>;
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
  return {
    business: mergedBusiness,
    brandImages: { ...DEFAULT_BARBER_CONFIG.brandImages, ...(partial.brandImages || {}) },
    services:
      Array.isArray(partial.services) && partial.services.length > 0
        ? partial.services.map((s) => normalizeServiceItem(s as MenuItem & { priceUsd?: string }))
        : DEFAULT_BARBER_CONFIG.services,
    tools:
      Array.isArray(partial.tools) && partial.tools.length > 0
        ? partial.tools
        : DEFAULT_BARBER_CONFIG.tools,
    gallery:
      Array.isArray(partial.gallery) && partial.gallery.length > 0
        ? partial.gallery
        : DEFAULT_BARBER_CONFIG.gallery,
    reviews:
      Array.isArray(partial.reviews) && partial.reviews.length > 0
        ? partial.reviews
        : DEFAULT_BARBER_CONFIG.reviews,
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

export function BarberConfigProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<BarberSiteConfig>(loadCachedConfig);
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== "undefined" ? normalizeRoute(window.location.pathname) : "/"
  );

  // Admin session token held strictly in React memory (never persisted in Web Storage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminStatus, setAdminStatus] = useState<AdminAuthStatus>({
    loading: true,
    configured: true,
    source: "unclaimed",
    authenticated: false,
    username: null,
  });

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigateTo = (target: AppRoute) => {
    const current = normalizeRoute(window.location.pathname);
    if (current !== target) {
      window.history.pushState({}, "", target);
      setRoute(target);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Load persisted site config (or guest reviews) from server on mount
  useEffect(() => {
    let active = true;
    fetch("/api/config")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (data.config) {
          const merged = mergeWithDefaults(data.config);
          setConfig(merged);
          try {
            localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(merged));
          } catch {
            // Ignore storage quota errors
          }
          return;
        }
        const guestReviews = Array.isArray(data.guestReviews)
          ? (data.guestReviews as ClientReview[])
          : [];
        const baseConfig: BarberSiteConfig =
          guestReviews.length > 0
            ? {
                ...DEFAULT_BARBER_CONFIG,
                reviews: [...guestReviews, ...DEFAULT_BARBER_CONFIG.reviews],
              }
            : DEFAULT_BARBER_CONFIG;
        setConfig(baseConfig);
        try {
          if (guestReviews.length > 0) {
            localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(baseConfig));
          } else {
            localStorage.removeItem(CONFIG_STORAGE_KEY);
          }
        } catch {
          // Ignore storage quota errors
        }
      })
      .catch(() => {
        // Fallback to cached/default config
      });
    return () => {
      active = false;
    };
  }, []);

  const refreshAdminStatus = async (tokenOverride?: string | null) => {
    const tokenToUse = tokenOverride !== undefined ? tokenOverride : adminToken;
    try {
      const res = await fetch("/api/admin/status", {
        headers: tokenToUse ? { Authorization: `Bearer ${tokenToUse}` } : undefined,
      });
      if (!res.ok) throw new Error("Status check failed");
      const data = await res.json();
      setAdminStatus({
        loading: false,
        configured: Boolean(data.configured),
        source: data.source || "unclaimed",
        authenticated: Boolean(data.authenticated),
        username: data.username || null,
      });
      if (!data.authenticated && tokenToUse) {
        setAdminToken(null);
      }
    } catch {
      setAdminStatus((prev) => ({ ...prev, loading: false }));
    }
  };

  useEffect(() => {
    refreshAdminStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      });
      return { ok: true };
    } catch {
      return { ok: false, error: "تعذر الاتصال بالخادم أثناء تهيئة الحساب." };
    }
  };

  const logoutAdmin = async () => {
    const token = adminToken;
    setAdminToken(null);
    setAdminStatus((prev) => ({
      ...prev,
      authenticated: false,
      username: null,
    }));
    try {
      await fetch("/api/admin/logout", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
    } catch {
      // Ignore network errors on logout
    }
  };

  const saveConfigToServer = async (nextConfig?: BarberSiteConfig) => {
    const targetConfig = nextConfig || config;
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
      try {
        localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(savedMerged));
      } catch {
        // Ignore storage errors
      }
      return { ok: true };
    } catch {
      return { ok: false, error: "تعذر الاتصال بالخادم أثناء الحفظ." };
    }
  };

  const resetConfigOnServer = async () => {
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
    if (!adminToken) {
      return { ok: false, error: "يرجى تسجيل الدخول أولاً." };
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

  const addReview = async (review: ClientReview) => {
    setConfig((prev) => {
      const updated = { ...prev, reviews: [review, ...prev.reviews] };
      try {
        localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });

    try {
      await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: review.author,
          rating: review.rating,
          text: review.text,
          source: review.source,
        }),
      });
    } catch {
      // Non-blocking fallback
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
        refreshAdminStatus,
        loginAdmin,
        claimAdmin,
        logoutAdmin,
        saveConfigToServer,
        resetConfigOnServer,
        uploadAdminImage,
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

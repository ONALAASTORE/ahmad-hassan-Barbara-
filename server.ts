import express, { Request, Response, NextFunction } from "express";
import path from "path";
import fs from "fs/promises";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Ephemeral fallback signing key when SESSION_SECRET env var is absent
const SESSION_SIGNING_KEY =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString("hex");

const DATA_DIR = path.resolve(process.cwd(), "data");
const CONFIG_DATA_PATH = path.resolve(DATA_DIR, "barber-site-data.json");
const GUEST_REVIEWS_PATH = path.resolve(DATA_DIR, "barber-guest-reviews.json");
const APPOINTMENTS_PATH = path.resolve(DATA_DIR, "barber-appointments.json");
const ADMIN_AUTH_PATH = path.resolve(DATA_DIR, "barber-admin-auth.json");
const UPLOADS_DIR = path.resolve(process.cwd(), "public", "assets", "uploads");

// Enable JSON bodies up to 8MB (supports image uploads)
app.use(express.json({ limit: "8mb" }));

interface StoredAdminAuth {
  username: string;
  salt: string;
  hash: string;
  createdAt: string;
}

interface SessionPayload {
  sub: string;
  exp: number;
}

const revokedTokens = new Set<string>();

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function constantTimeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signSessionToken(username: string): string {
  const payload: SessionPayload = {
    sub: username,
    exp: Date.now() + 1000 * 60 * 60 * 12, // 12 hours
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", SESSION_SIGNING_KEY)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string): SessionPayload | null {
  if (!token || revokedTokens.has(token)) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", SESSION_SIGNING_KEY)
    .update(encoded)
    .digest("base64url");
  if (!constantTimeCompare(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (!parsed || typeof parsed.sub !== "string" || typeof parsed.exp !== "number") {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string {
  const auth = req.headers.authorization || "";
  if (!auth.startsWith("Bearer ")) return "";
  return auth.slice(7).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  const session = verifySessionToken(token);
  if (!session) {
    return res.status(401).json({ error: "غير مصرح: يرجى تسجيل الدخول كمسؤول أولاً." });
  }
  (req as Request & { adminUser?: string }).adminUser = session.sub;
  return next();
}

function getEnvAdminCredentials(): { username: string; password: string } | null {
  const username = (process.env.ADMIN_USERNAME || "").trim();
  const password = process.env.ADMIN_PASSWORD || "";
  if (username.length > 0 && password.length > 0) {
    return { username, password };
  }
  return null;
}

async function readClaimedAdmin(): Promise<StoredAdminAuth | null> {
  try {
    const raw = await fs.readFile(ADMIN_AUTH_PATH, "utf8");
    const parsed = JSON.parse(raw) as StoredAdminAuth;
    if (parsed && parsed.username && parsed.salt && parsed.hash) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

async function readStoredSiteConfig(): Promise<Record<string, unknown> | null> {
  try {
    const raw = await fs.readFile(CONFIG_DATA_PATH, "utf8");
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return null;
  }
}

async function writeStoredSiteConfig(data: Record<string, unknown>): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(CONFIG_DATA_PATH, JSON.stringify(data, null, 2), "utf8");
}

async function readGuestReviews(): Promise<Record<string, unknown>[]> {
  try {
    const raw = await fs.readFile(GUEST_REVIEWS_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeGuestReviews(reviews: Record<string, unknown>[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(GUEST_REVIEWS_PATH, JSON.stringify(reviews, null, 2), "utf8");
}

async function readAppointments(): Promise<Record<string, unknown>[]> {
  try {
    const raw = await fs.readFile(APPOINTMENTS_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeAppointments(items: Record<string, unknown>[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(APPOINTMENTS_PATH, JSON.stringify(items, null, 2), "utf8");
}

const VALID_APPOINTMENT_STATUSES = new Set(["pending", "confirmed", "completed", "cancelled"]);
const VALID_FAQ_CATEGORIES = new Set(["booking", "grooming", "policies"]);
const VALID_HIGHLIGHT_ICONS = new Set(["scissors", "sparkles", "star", "clock", "shield", "mappin"]);
const VALID_REVIEW_STATUSES = new Set(["approved", "pending", "hidden"]);
const VALID_WORKING_DAY_KEYS = new Set(["mon", "tue", "wed", "thu", "fri", "sat", "sun"]);
const VALID_ANNOUNCEMENT_TONES = new Set(["gold", "closed", "info"]);

// Simple per-IP in-memory rate limiter for public booking requests (max 6 per 10 min)
const PUBLIC_BOOKING_WINDOW_MS = 10 * 60 * 1000;
const PUBLIC_BOOKING_MAX_PER_WINDOW = 6;
const publicBookingRateMap = new Map<string, number[]>();

function isPublicBookingRateLimited(key: string): boolean {
  const now = Date.now();
  const timestamps = (publicBookingRateMap.get(key) || []).filter(
    (ts) => now - ts < PUBLIC_BOOKING_WINDOW_MS
  );
  if (timestamps.length >= PUBLIC_BOOKING_MAX_PER_WINDOW) {
    publicBookingRateMap.set(key, timestamps);
    return true;
  }
  timestamps.push(now);
  publicBookingRateMap.set(key, timestamps);
  // Prevent unbounded memory growth
  if (publicBookingRateMap.size > 500) {
    for (const [k, list] of publicBookingRateMap.entries()) {
      if (list.every((ts) => now - ts >= PUBLIC_BOOKING_WINDOW_MS)) {
        publicBookingRateMap.delete(k);
      }
    }
  }
  return false;
}

function isSafeString(val: unknown, maxLen = 500): val is string {
  return typeof val === "string" && val.length <= maxLen;
}

function sanitizeConfigUrl(url: unknown): string {
  if (typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/assets/")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return trimmed;
    }
  } catch {
    // Reject invalid or relative dangerous schemes
  }
  return "";
}

// ----------------------------------------------------------------------------
// 1. Public & Protected Site Config APIs
// ----------------------------------------------------------------------------
app.get("/api/config", async (_req, res) => {
  const saved = await readStoredSiteConfig();
  if (!saved) {
    return res.json({ config: null, guestReviews: [] });
  }
  // Filter out pending or hidden reviews from the public response
  const publicReviews = Array.isArray(saved.reviews)
    ? saved.reviews.filter((r) => {
        const rev = r as Record<string, unknown>;
        return rev?.status !== "pending" && rev?.status !== "hidden";
      })
    : [];
  return res.json({ config: { ...saved, reviews: publicReviews }, guestReviews: [] });
});

// Admin endpoint returning the complete config including hidden reviews
app.get("/api/admin/config", requireAdmin, async (_req, res) => {
  const saved = await readStoredSiteConfig();
  return res.json({ config: saved });
});

app.put("/api/config", requireAdmin, async (req, res) => {
  try {
    const incoming = req.body?.config;
    if (!incoming || typeof incoming !== "object") {
      return res.status(400).json({ error: "صيغة بيانات الإعدادات غير صالحة." });
    }

    const {
      business,
      brandImages,
      heroHighlights,
      workingDays,
      faqs,
      services,
      combos,
      tools,
      gallery,
      beforeAfter,
      stylePresets,
      reviews,
    } = incoming as Record<string, unknown>;

    if (
      !business ||
      typeof business !== "object" ||
      !brandImages ||
      typeof brandImages !== "object" ||
      !Array.isArray(services) ||
      !Array.isArray(tools) ||
      !Array.isArray(gallery) ||
      !Array.isArray(reviews)
    ) {
      return res.status(400).json({ error: "حقول الإعدادات الأساسية غير مكتملة." });
    }

    const b = business as Record<string, unknown>;
    if (!isSafeString(b.name, 120) || !isSafeString(b.whatsappNumber, 40)) {
      return res.status(400).json({ error: "يرجى التحقق من اسم الصالون ورقم الواتساب." });
    }

    // Sanitize URLs inside business, brandImages, and gallery
    const sanitizedBusiness = {
      ...b,
      instagramUrl: sanitizeConfigUrl(b.instagramUrl) || "https://www.instagram.com/barber_ahmad_hassan/",
      directionsUrl: sanitizeConfigUrl(b.directionsUrl) || "https://maps.app.goo.gl/WPtLEFoEEGkLBtwC7",
      mapEmbedUrl:
        sanitizeConfigUrl(b.mapEmbedUrl) ||
        "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1660!2d35.4030927!3d33.6279679!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x151ee5abcbb7a987%3A0x7156726e0c60a9ca!2sAhmad%20Hassan%20Barber!5e0!3m2!1sar!2slb!4v1733340000000!5m2!1sar!2slb",
      announcementEnabled: Boolean(b.announcementEnabled),
      announcementText: isSafeString(b.announcementText, 240) ? b.announcementText.trim() : "",
      announcementTone:
        typeof b.announcementTone === "string" && VALID_ANNOUNCEMENT_TONES.has(b.announcementTone)
          ? b.announcementTone
          : "closed",
    };

    const bi = brandImages as Record<string, unknown>;
    const sanitizedBrandImages = {
      logo: sanitizeConfigUrl(bi.logo) || "/assets/aistudio/Screenshot_2026-12-02_181716_b7e2d3d8.png",
      heroFeatured:
        sanitizeConfigUrl(bi.heroFeatured) || "/assets/aistudio/Screenshot_2026-12-02_181716_b7e2d3d8.png",
      storefrontExterior:
        sanitizeConfigUrl(bi.storefrontExterior) ||
        "/assets/aistudio/934320095_2211186903132635_2686004913586367958_n_d96e6653.jpg",
      salonInterior:
        sanitizeConfigUrl(bi.salonInterior) ||
        "/assets/aistudio/938067686_1168138162239264_7815526765408240991_n_f0bc63df.jpg",
    };

    const sanitizedHighlights = Array.isArray(heroHighlights)
      ? heroHighlights.slice(0, 6).map((h, idx) => {
          const item = h as Record<string, unknown>;
          const iconKey =
            typeof item.iconKey === "string" && VALID_HIGHLIGHT_ICONS.has(item.iconKey)
              ? item.iconKey
              : "scissors";
          return {
            id: isSafeString(item.id, 60) && item.id.trim() ? item.id.trim() : `hl-${idx}`,
            iconKey,
            title: isSafeString(item.title, 100) ? item.title.trim() : "",
            desc: isSafeString(item.desc, 220) ? item.desc.trim() : "",
          };
        })
      : undefined;

    const sanitizedWorkingDays = Array.isArray(workingDays)
      ? workingDays
          .slice(0, 7)
          .filter((d) => {
            const item = d as Record<string, unknown>;
            return typeof item?.key === "string" && VALID_WORKING_DAY_KEYS.has(item.key);
          })
          .map((d) => {
            const item = d as Record<string, unknown>;
            return {
              key: item.key,
              labelAr: isSafeString(item.labelAr, 40) ? item.labelAr.trim() : String(item.key),
              isOpen: Boolean(item.isOpen),
              hours: isSafeString(item.hours, 100) ? item.hours.trim() : "",
            };
          })
      : undefined;

    const sanitizedFaqs = Array.isArray(faqs)
      ? faqs.slice(0, 40).map((f, idx) => {
          const item = f as Record<string, unknown>;
          const cat =
            typeof item.category === "string" && VALID_FAQ_CATEGORIES.has(item.category)
              ? item.category
              : "booking";
          return {
            id: isSafeString(item.id, 60) && item.id.trim() ? item.id.trim() : `faq-${idx}`,
            category: cat,
            categoryLabel: isSafeString(item.categoryLabel, 60) ? item.categoryLabel.trim() : "",
            question: isSafeString(item.question, 240) ? item.question.trim() : "",
            answer: isSafeString(item.answer, 1000) ? item.answer.trim() : "",
          };
        })
      : undefined;

    const sanitizedServices = services.slice(0, 50).map((s) => {
      const item = s as Record<string, unknown>;
      return {
        ...item,
        featuredImage: item.featuredImage ? sanitizeConfigUrl(item.featuredImage) || undefined : undefined,
      };
    });

    const sanitizedCombos = Array.isArray(combos)
      ? combos.slice(0, 30).map((c, idx) => {
          const item = c as Record<string, unknown>;
          return {
            id: isSafeString(item.id, 60) && item.id.trim() ? item.id.trim() : `combo-${idx}`,
            name: isSafeString(item.name, 120) ? item.name.trim() : "",
            badge: isSafeString(item.badge, 40) ? item.badge.trim() : "",
            duration: isSafeString(item.duration, 40) ? item.duration.trim() : "",
            includedItems: Array.isArray(item.includedItems)
              ? item.includedItems.slice(0, 10).map((inc) => String(inc).slice(0, 120))
              : [],
            regularPriceLbp: isSafeString(item.regularPriceLbp, 40) ? item.regularPriceLbp.trim() : "",
            comboPriceLbp: isSafeString(item.comboPriceLbp, 40) ? item.comboPriceLbp.trim() : "",
            description: isSafeString(item.description, 320) ? item.description.trim() : "",
            featured: Boolean(item.featured),
          };
        })
      : undefined;

    const sanitizedGallery = gallery.slice(0, 50).map((g) => {
      const item = g as Record<string, unknown>;
      return {
        ...item,
        image: sanitizeConfigUrl(item.image) || "/assets/aistudio/Screenshot_2026-12-02_181716_b7e2d3d8.png",
        instagramUrl: sanitizeConfigUrl(item.instagramUrl) || sanitizedBusiness.instagramUrl,
      };
    });

    const sanitizedBeforeAfter = Array.isArray(beforeAfter)
      ? beforeAfter.slice(0, 20).map((bItem, idx) => {
          const item = bItem as Record<string, unknown>;
          return {
            id: isSafeString(item.id, 60) && item.id.trim() ? item.id.trim() : `ba-${idx}`,
            category: isSafeString(item.category, 30) ? item.category : "fades",
            categoryLabel: isSafeString(item.categoryLabel, 60) ? item.categoryLabel.trim() : "",
            title: isSafeString(item.title, 120) ? item.title.trim() : "",
            subtitle: isSafeString(item.subtitle, 160) ? item.subtitle.trim() : "",
            beforeImage: sanitizeConfigUrl(item.beforeImage) || "/assets/before-after/fade-before.jpg",
            afterImage: sanitizeConfigUrl(item.afterImage) || "/assets/before-after/fade-after.jpg",
            styleNote: isSafeString(item.styleNote, 320) ? item.styleNote.trim() : "",
          };
        })
      : undefined;

    const sanitizedStylePresets = Array.isArray(stylePresets)
      ? stylePresets.slice(0, 12).map((pItem, idx) => {
          const item = pItem as Record<string, unknown>;
          const safeAfter =
            sanitizeConfigUrl(item.afterImage) || "/assets/before-after/fade-after.jpg";
          const safeThumb = sanitizeConfigUrl(item.thumb) || safeAfter;
          const safeSampleBefore = item.sampleBeforeImage
            ? sanitizeConfigUrl(item.sampleBeforeImage) || undefined
            : undefined;
          return {
            id: isSafeString(item.id, 60) && item.id.trim() ? item.id.trim() : `style-${idx}`,
            shortLabel: isSafeString(item.shortLabel, 40) ? item.shortLabel.trim() : "ستايل",
            categoryLabel: isSafeString(item.categoryLabel, 60) ? item.categoryLabel.trim() : "",
            title: isSafeString(item.title, 120) ? item.title.trim() : "",
            subtitle: isSafeString(item.subtitle, 180) ? item.subtitle.trim() : "",
            styleNote: isSafeString(item.styleNote, 360) ? item.styleNote.trim() : "",
            thumb: safeThumb,
            ...(safeSampleBefore ? { sampleBeforeImage: safeSampleBefore } : {}),
            afterImage: safeAfter,
            isRealPair: Boolean(item.isRealPair),
          };
        })
      : undefined;

    const sanitizedReviews = reviews.slice(0, 120).map((r, idx) => {
      const item = r as Record<string, unknown>;
      const status =
        typeof item.status === "string" && VALID_REVIEW_STATUSES.has(item.status)
          ? item.status
          : "approved";
      return {
        id: isSafeString(item.id, 80) && item.id.trim() ? item.id.trim() : `rev-${idx}`,
        author: isSafeString(item.author, 80) ? item.author.trim() : "عميل الصالون",
        rating: Math.min(5, Math.max(1, Math.round(Number(item.rating) || 5))),
        date: isSafeString(item.date, 60) ? item.date.trim() : "تقييم جوجل",
        text: isSafeString(item.text, 400) ? item.text.trim() : "",
        source: isSafeString(item.source, 80) ? item.source.trim() : "جدرا، جبل لبنان",
        status,
      };
    });

    const cleanConfig = {
      business: sanitizedBusiness,
      brandImages: sanitizedBrandImages,
      ...(sanitizedHighlights ? { heroHighlights: sanitizedHighlights } : {}),
      ...(sanitizedWorkingDays ? { workingDays: sanitizedWorkingDays } : {}),
      ...(sanitizedFaqs ? { faqs: sanitizedFaqs } : {}),
      services: sanitizedServices,
      ...(sanitizedCombos ? { combos: sanitizedCombos } : {}),
      tools: tools.slice(0, 12),
      gallery: sanitizedGallery,
      ...(sanitizedBeforeAfter ? { beforeAfter: sanitizedBeforeAfter } : {}),
      ...(sanitizedStylePresets ? { stylePresets: sanitizedStylePresets } : {}),
      reviews: sanitizedReviews,
    };

    await writeStoredSiteConfig(cleanConfig);
    return res.json({ ok: true, config: cleanConfig });
  } catch (error) {
    console.error("Failed to save site config:", error);
    return res.status(500).json({ error: "تعذر حفظ الإعدادات على الخادم." });
  }
});

app.post("/api/config/reset", requireAdmin, async (_req, res) => {
  try {
    await fs.rm(CONFIG_DATA_PATH, { force: true });
    await fs.rm(GUEST_REVIEWS_PATH, { force: true });
    return res.json({ ok: true });
  } catch (error) {
    console.error("Failed to reset site config:", error);
    return res.status(500).json({ error: "تعذر استعادة الإعدادات الافتراضية." });
  }
});

// Guest review submission endpoint (public, validated, queued for admin approval)
app.post("/api/reviews", async (req, res) => {
  try {
    const { author, rating, text, source } = req.body || {};
    if (
      !isSafeString(author, 60) ||
      !author.trim() ||
      !isSafeString(text, 300) ||
      !text.trim()
    ) {
      return res.status(400).json({ error: "الاسم والتعليق مطلوبان." });
    }
    const cleanRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));
    const newReview = {
      id: `rev-${Date.now()}-${crypto.randomBytes(2).toString("hex")}`,
      author: author.trim(),
      rating: cleanRating,
      date: "تقييم عميل جديد",
      text: text.trim(),
      source: isSafeString(source, 80) && source.trim() ? source.trim() : "جدرا، جبل لبنان",
      status: "pending",
    };

    const existingPending = await readGuestReviews();
    await writeGuestReviews([newReview, ...existingPending.slice(0, 99)]);

    return res.json({ ok: true, pendingModeration: true, reviewId: newReview.id });
  } catch (error) {
    console.error("Failed to save review:", error);
    return res.status(500).json({ error: "تعذر إرسال التقييم." });
  }
});

// Protected review moderation queue endpoints
app.get("/api/admin/reviews", requireAdmin, async (_req, res) => {
  try {
    const pending = await readGuestReviews();
    return res.json({ pending });
  } catch (error) {
    console.error("Failed to load pending reviews:", error);
    return res.status(500).json({ error: "تعذر تحميل التقييمات المنتظرة." });
  }
});

app.post("/api/admin/reviews/:id/moderate", requireAdmin, async (req, res) => {
  try {
    const targetId = String(req.params.id || "").trim();
    const action = String(req.body?.action || "").trim();
    if (!targetId || !["approve", "hide", "delete"].includes(action)) {
      return res.status(400).json({ error: "طلب المراجعة غير صالح." });
    }

    const pending = await readGuestReviews();
    const found = pending.find((r) => r.id === targetId);
    if (!found) {
      return res.status(404).json({ error: "التقييم غير موجود في قائمة الانتظار." });
    }

    const remainingPending = pending.filter((r) => r.id !== targetId);
    await writeGuestReviews(remainingPending);

    let approvedReview: Record<string, unknown> | null = null;
    let persistedToConfig = false;
    if (action === "approve") {
      approvedReview = {
        ...found,
        date: "تقييم عميل موثق",
        status: "approved",
      };
      const existingConfig = await readStoredSiteConfig();
      if (existingConfig) {
        const currentReviews = Array.isArray(existingConfig.reviews) ? existingConfig.reviews : [];
        existingConfig.reviews = [approvedReview, ...currentReviews.slice(0, 119)];
        await writeStoredSiteConfig(existingConfig);
        persistedToConfig = true;
      }
    }

    return res.json({
      ok: true,
      pending: remainingPending,
      approvedReview,
      persistedToConfig,
    });
  } catch (error) {
    console.error("Failed to moderate review:", error);
    return res.status(500).json({ error: "تعذر تحديث حالة التقييم." });
  }
});

// Public Guest Appointment Request Endpoint (validated, rate-limited, strictly forced to 'pending')
app.post("/api/appointments", async (req, res) => {
  try {
    const clientIp =
      (typeof req.headers["x-forwarded-for"] === "string"
        ? req.headers["x-forwarded-for"].split(",")[0].trim()
        : req.socket?.remoteAddress) || "unknown";
    if (isPublicBookingRateLimited(clientIp)) {
      return res.status(429).json({
        error: "تم إرسال عدة طلبات خلال وقت قصير. يرجى الانتظار قليلاً أو التواصل عبر واتساب.",
      });
    }

    const { clientName, phone, serviceName, preferredDay, preferredTime, notes } =
      req.body || {};
    if (!isSafeString(clientName, 80) || !clientName.trim()) {
      return res.status(400).json({ error: "يرجى إدخال الاسم الكريم." });
    }
    if (!isSafeString(phone, 40) || phone.replace(/[^0-9]/g, "").length < 6) {
      return res.status(400).json({ error: "يرجى إدخال رقم هاتف أو واتساب صالح." });
    }
    if (!isSafeString(serviceName, 160)) {
      return res.status(400).json({ error: "اسم الخدمة غير صالح." });
    }

    const entry = {
      id: `appt-${Date.now()}-${crypto.randomBytes(2).toString("hex")}`,
      clientName: clientName.trim(),
      phone: phone.trim(),
      serviceName: serviceName.trim(),
      preferredDay: isSafeString(preferredDay, 40) ? preferredDay.trim() : "",
      preferredTime: isSafeString(preferredTime, 40) ? preferredTime.trim() : "",
      notes: isSafeString(notes, 400) ? notes.trim() : "",
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    const existing = await readAppointments();
    const updated = [entry, ...existing.slice(0, 199)];
    await writeAppointments(updated);
    return res.status(201).json({ ok: true, id: entry.id, status: "pending" });
  } catch (error) {
    console.error("Failed to create public appointment:", error);
    return res.status(500).json({ error: "تعذر إرسال طلب الموعد حالياً." });
  }
});

// Protected Appointment Requests / WhatsApp Inquiries Management
app.get("/api/admin/appointments", requireAdmin, async (_req, res) => {
  try {
    const items = await readAppointments();
    return res.json({ appointments: items });
  } catch (error) {
    console.error("Failed to read appointments:", error);
    return res.status(500).json({ error: "تعذر تحميل طلبات المواعيد." });
  }
});

app.post("/api/admin/appointments", requireAdmin, async (req, res) => {
  try {
    const { clientName, phone, serviceName, preferredDay, preferredTime, notes, status } =
      req.body || {};
    if (!isSafeString(clientName, 80) || !clientName.trim()) {
      return res.status(400).json({ error: "اسم العميل مطلوب." });
    }
    const cleanStatus =
      typeof status === "string" && VALID_APPOINTMENT_STATUSES.has(status) ? status : "pending";
    const entry = {
      id: `appt-${Date.now()}-${crypto.randomBytes(2).toString("hex")}`,
      clientName: clientName.trim(),
      phone: isSafeString(phone, 40) ? phone.trim() : "",
      serviceName: isSafeString(serviceName, 120) ? serviceName.trim() : "",
      preferredDay: isSafeString(preferredDay, 40) ? preferredDay.trim() : "",
      preferredTime: isSafeString(preferredTime, 40) ? preferredTime.trim() : "",
      notes: isSafeString(notes, 400) ? notes.trim() : "",
      status: cleanStatus,
      createdAt: new Date().toISOString(),
    };
    const existing = await readAppointments();
    const updated = [entry, ...existing.slice(0, 199)];
    await writeAppointments(updated);
    return res.json({ ok: true, appointment: entry, appointments: updated });
  } catch (error) {
    console.error("Failed to create appointment:", error);
    return res.status(500).json({ error: "تعذر إضافة طلب الموعد." });
  }
});

app.patch("/api/admin/appointments/:id", requireAdmin, async (req, res) => {
  try {
    const targetId = String(req.params.id || "").trim();
    const { status, preferredDay, preferredTime, notes, serviceName } = req.body || {};
    const existing = await readAppointments();
    const idx = existing.findIndex((item) => item.id === targetId);
    if (idx === -1) {
      return res.status(404).json({ error: "طلب الموعد غير موجود." });
    }
    const current = existing[idx];
    const nextEntry = {
      ...current,
      ...(typeof status === "string" && VALID_APPOINTMENT_STATUSES.has(status) ? { status } : {}),
      ...(isSafeString(preferredDay, 40) ? { preferredDay: preferredDay.trim() } : {}),
      ...(isSafeString(preferredTime, 40) ? { preferredTime: preferredTime.trim() } : {}),
      ...(isSafeString(notes, 400) ? { notes: notes.trim() } : {}),
      ...(isSafeString(serviceName, 120) ? { serviceName: serviceName.trim() } : {}),
    };
    existing[idx] = nextEntry;
    await writeAppointments(existing);
    return res.json({ ok: true, appointment: nextEntry, appointments: existing });
  } catch (error) {
    console.error("Failed to update appointment:", error);
    return res.status(500).json({ error: "تعذر تحديث طلب الموعد." });
  }
});

app.delete("/api/admin/appointments/:id", requireAdmin, async (req, res) => {
  try {
    const targetId = String(req.params.id || "").trim();
    const existing = await readAppointments();
    const updated = existing.filter((item) => item.id !== targetId);
    if (updated.length === existing.length) {
      return res.status(404).json({ error: "طلب الموعد غير موجود." });
    }
    await writeAppointments(updated);
    return res.json({ ok: true, appointments: updated });
  } catch (error) {
    console.error("Failed to delete appointment:", error);
    return res.status(500).json({ error: "تعذر حذف طلب الموعد." });
  }
});

// ----------------------------------------------------------------------------
// 2. Protected Admin Auth & Upload Endpoints
// ----------------------------------------------------------------------------
app.get("/api/admin/status", async (req, res) => {
  const envCreds = getEnvAdminCredentials();
  const claimed = await readClaimedAdmin();
  const token = extractBearerToken(req);
  const session = verifySessionToken(token);

  const source = envCreds ? "env" : claimed ? "claimed" : "unclaimed";
  return res.json({
    configured: source !== "unclaimed",
    source,
    authenticated: !!session,
    username: session?.sub || null,
  });
});

app.post("/api/admin/claim", async (req, res) => {
  try {
    const envCreds = getEnvAdminCredentials();
    const existingClaim = await readClaimedAdmin();
    if (envCreds || existingClaim) {
      return res.status(409).json({
        error: "حساب الإدارة مهيّأ مسبقاً. يرجى تسجيل الدخول.",
      });
    }

    const { username, password } = req.body || {};
    if (!isSafeString(username, 60) || username.trim().length < 2) {
      return res.status(400).json({ error: "اسم المستخدم يجب أن لا يقل عن حرفين." });
    }
    if (typeof password !== "string" || password.length < 6 || password.length > 128) {
      return res.status(400).json({ error: "كلمة المرور يجب أن تكون بين 6 و 128 حرفاً." });
    }

    const salt = crypto.randomBytes(16).toString("hex");
    const hash = hashPassword(password, salt);
    const record: StoredAdminAuth = {
      username: username.trim(),
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };

    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(ADMIN_AUTH_PATH, JSON.stringify(record, null, 2), {
      encoding: "utf8",
      flag: "wx",
    });

    const token = signSessionToken(record.username);
    return res.json({ ok: true, token, username: record.username });
  } catch (error: unknown) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code?: string }).code === "EEXIST"
    ) {
      return res.status(409).json({ error: "حساب الإدارة مهيّأ مسبقاً." });
    }
    console.error("Admin claim error:", error);
    return res.status(500).json({ error: "تعذر إعداد حساب الإدارة." });
  }
});

app.post("/api/admin/login", async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (typeof username !== "string" || typeof password !== "string") {
      return res.status(400).json({ error: "يرجى إدخال اسم المستخدم وكلمة المرور." });
    }

    const trimmedUser = username.trim();
    const envCreds = getEnvAdminCredentials();

    if (envCreds) {
      const userOk = constantTimeCompare(trimmedUser, envCreds.username);
      const passOk = constantTimeCompare(password, envCreds.password);
      if (!userOk || !passOk) {
        return res.status(401).json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة." });
      }
      const token = signSessionToken(envCreds.username);
      return res.json({ ok: true, token, username: envCreds.username });
    }

    const claimed = await readClaimedAdmin();
    if (!claimed) {
      return res.status(403).json({
        error: "لم يتم إعداد حساب الإدارة بعد. يرجى إنشاء بيانات الدخول أولاً.",
      });
    }

    const userOk = constantTimeCompare(trimmedUser, claimed.username);
    const candidateHash = hashPassword(password, claimed.salt);
    const passOk = constantTimeCompare(candidateHash, claimed.hash);

    if (!userOk || !passOk) {
      return res.status(401).json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة." });
    }

    const token = signSessionToken(claimed.username);
    return res.json({ ok: true, token, username: claimed.username });
  } catch (error) {
    console.error("Admin login error:", error);
    return res.status(500).json({ error: "حدث خطأ أثناء تسجيل الدخول." });
  }
});

app.post("/api/admin/logout", (req, res) => {
  const token = extractBearerToken(req);
  if (token) {
    revokedTokens.add(token);
  }
  return res.json({ ok: true });
});

app.post("/api/admin/upload-image", requireAdmin, async (req, res) => {
  try {
    const { dataUrl, fileName } = req.body || {};
    if (typeof dataUrl !== "string") {
      return res.status(400).json({ error: "ملف الصورة غير صالح." });
    }

    const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      return res
        .status(400)
        .json({ error: "يُسمح فقط برفع صور بصيغة PNG أو JPG أو WEBP." });
    }

    const ext = match[1] === "jpeg" ? "jpg" : match[1];
    const buffer = Buffer.from(match[2], "base64");
    if (buffer.byteLength === 0 || buffer.byteLength > 5 * 1024 * 1024) {
      return res.status(400).json({ error: "حجم الصورة يجب أن يكون أقل من 5 ميجابايت." });
    }

    const baseName =
      typeof fileName === "string"
        ? fileName.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) || "upload"
        : "upload";
    const safeFilename = `${baseName}_${Date.now()}_${crypto.randomBytes(4).toString("hex")}.${ext}`;

    await fs.mkdir(UPLOADS_DIR, { recursive: true });
    const resolvedTarget = path.resolve(UPLOADS_DIR, safeFilename);
    if (!resolvedTarget.startsWith(UPLOADS_DIR + path.sep)) {
      return res.status(400).json({ error: "مسار الملف غير مسموح به." });
    }

    await fs.writeFile(resolvedTarget, buffer);
    return res.json({ ok: true, url: `/assets/uploads/${safeFilename}` });
  } catch (error) {
    console.error("Image upload error:", error);
    return res.status(500).json({ error: "تعذر حفظ الصورة المرفوعة." });
  }
});

// Lazy-initialized Gemini client
let aiClient: GoogleGenAI | null = null;

function getAI(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn(
        "GEMINI_API_KEY environment variable is not defined. AI agent mocks will cover operations."
      );
    }
    aiClient = new GoogleGenAI({
      apiKey: key || "MOCK_KEY_VAL",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Optional AI Insights endpoint (protected by Admin auth)
app.post("/api/admin/insights", requireAdmin, async (req, res) => {
  try {
    const { bookings, reviews, stats } = req.body;

    const keyExist = !!process.env.GEMINI_API_KEY;
    if (!keyExist) {
      return res.json({
        insights:
          "### إحصائيات صالون أحمد حسن\n\nيمكن تفعيل GEMINI_API_KEY في الإعدادات للحصول على تقارير تحليلية تلقائية.",
      });
    }

    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Stats: ${JSON.stringify(stats || {})}, Bookings: ${JSON.stringify(
        bookings || []
      )}, Reviews: ${JSON.stringify(reviews || [])}`,
      config: {
        systemInstruction:
          "You are a concise Arabic business advisor for Ahmad Hassan Barber in Jadra, Mount Lebanon. Always respond in clear Arabic.",
        temperature: 0.7,
      },
    });

    return res.json({ insights: response.text || "" });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "حدث خطأ داخلي في الخادم.";
    return res.status(500).json({ error: message });
  }
});

// ----------------------------------------------------------------------------
// 3. Static uploads + Vite development middleware OR production static server
// ----------------------------------------------------------------------------
async function boot() {
  // Always serve uploaded images directly from UPLOADS_DIR in both dev and production
  app.use("/assets/uploads", express.static(UPLOADS_DIR));

  // Return clean JSON 404 for unknown /api routes instead of falling through to SPA HTML
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "المسار المطلوب غير موجود." });
  });

  if (process.env.NODE_ENV !== "production") {
    console.log("Starting Express backend in DEVELOPMENT mode with Vite sync...");
    app.get("/manifest.webmanifest", (_req, res) => {
      res.setHeader("Content-Type", "application/manifest+json; charset=utf-8");
      res.json({
        id: "/",
        name: "صالون أحمد حسن للحلاقة — جدرا",
        short_name: "أحمد حسن",
        description:
          "قائمة الخدمات بالليرة اللبنانية، باقات التوفير، معرض قبل وبعد، وحجز سريع عبر واتساب لصالون أحمد حسن في جدرا، جبل لبنان.",
        lang: "ar",
        dir: "rtl",
        theme_color: "#FFFFFF",
        background_color: "#FFFFFF",
        display: "standalone",
        orientation: "portrait",
        scope: "/",
        start_url: "/",
        categories: ["lifestyle", "beauty"],
        icons: [
          { src: "/pwa-192x192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "/pwa-512x512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "/pwa-maskable-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
          { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
        ],
      });
    });
    const disableHmrWsPlugin = {
      name: "disable-hmr-websocket",
      enforce: "post" as const,
      transform(code: string, id: string) {
        if (id.includes("vite/dist/client/client.mjs")) {
          return {
            code: code
              .replace(
                "async connect(handlers) {",
                "async connect(handlers) { return;"
              )
              .replace(
                "ws.send(JSON.stringify(data));",
                "ws?.send(JSON.stringify(data));"
              ),
            map: null,
          };
        }
        return null;
      },
    };
    const vite = await createViteServer({
      plugins: [disableHmrWsPlugin],
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting Express backend in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    const publicPath = path.join(process.cwd(), "public");
    app.use(express.static(distPath));
    app.use(express.static(publicPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server actively responding on http://localhost:${PORT}`);
  });
}

boot().catch((err) => {
  console.error("Express server bootstrap failed:", err);
});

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
  const guestReviews = saved ? [] : await readGuestReviews();
  return res.json({ config: saved, guestReviews });
});

app.put("/api/config", requireAdmin, async (req, res) => {
  try {
    const incoming = req.body?.config;
    if (!incoming || typeof incoming !== "object") {
      return res.status(400).json({ error: "صيغة بيانات الإعدادات غير صالحة." });
    }

    const { business, brandImages, services, tools, gallery, reviews } = incoming as Record<
      string,
      unknown
    >;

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
      directionsUrl: sanitizeConfigUrl(b.directionsUrl) || "https://maps.google.com/?q=JCH2%2B43,+Jadra,+Mount+Lebanon,+Lebanon",
      mapEmbedUrl: sanitizeConfigUrl(b.mapEmbedUrl) || "",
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

    const sanitizedServices = services.slice(0, 50).map((s) => {
      const item = s as Record<string, unknown>;
      return {
        ...item,
        featuredImage: item.featuredImage ? sanitizeConfigUrl(item.featuredImage) || undefined : undefined,
      };
    });

    const sanitizedGallery = gallery.slice(0, 50).map((g) => {
      const item = g as Record<string, unknown>;
      return {
        ...item,
        image: sanitizeConfigUrl(item.image) || "/assets/aistudio/Screenshot_2026-12-02_181716_b7e2d3d8.png",
        instagramUrl: sanitizeConfigUrl(item.instagramUrl) || sanitizedBusiness.instagramUrl,
      };
    });

    const cleanConfig = {
      business: sanitizedBusiness,
      brandImages: sanitizedBrandImages,
      services: sanitizedServices,
      tools: tools.slice(0, 12),
      gallery: sanitizedGallery,
      reviews: reviews.slice(0, 100),
    };

    await writeStoredSiteConfig(cleanConfig);
    await fs.rm(GUEST_REVIEWS_PATH, { force: true });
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

// Guest review submission endpoint (public, validated)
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
      id: `rev-${Date.now()}`,
      author: author.trim(),
      rating: cleanRating,
      date: "تقييم العميل",
      text: text.trim(),
      source: isSafeString(source, 80) && source.trim() ? source.trim() : "جدرا، جبل لبنان",
    };

    const existing = await readStoredSiteConfig();
    if (existing && Array.isArray(existing.reviews)) {
      existing.reviews = [newReview, ...existing.reviews.slice(0, 99)];
      await writeStoredSiteConfig(existing);
    } else {
      const existingGuest = await readGuestReviews();
      await writeGuestReviews([newReview, ...existingGuest.slice(0, 99)]);
    }

    return res.json({ ok: true, review: newReview });
  } catch (error) {
    console.error("Failed to save review:", error);
    return res.status(500).json({ error: "تعذر إرسال التقييم." });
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
          "You are a concise business advisor for Ahmad Hassan Barber in Jadra, Mount Lebanon.",
        temperature: 0.7,
      },
    });

    return res.json({ insights: response.text || "" });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal CRM error.";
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
    res.status(404).json({ error: "API route not found." });
  });

  if (process.env.NODE_ENV !== "production") {
    console.log("Starting Express backend in DEVELOPMENT mode with Vite sync...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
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

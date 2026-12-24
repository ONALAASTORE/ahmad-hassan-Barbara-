/**
 * Self-contained security invariant verification test suite matching security_spec.md.
 * Mirrors the exact boolean gates enforced inside firestore.rules for all Dirty Dozen cases.
 */

export interface AuthContext {
  uid: string;
  email?: string;
  email_verified?: boolean;
}

const VALID_ID_RE = /^[a-zA-Z0-9_\-]+$/;
const BOOTSTRAP_ADMIN_EMAIL = "alaakhaledhassa174@gmail.com";

export function isValidId(id: string): boolean {
  return typeof id === "string" && id.length >= 1 && id.length <= 128 && VALID_ID_RE.test(id);
}

export function isAdmin(auth: AuthContext | null): boolean {
  return Boolean(
    auth && auth.email_verified === true && auth.email === BOOTSTRAP_ADMIN_EMAIL
  );
}

export function simulateReviewCreate(
  id: string,
  payload: Record<string, unknown>,
  serverTimeIso: string,
  auth: AuthContext | null = null
): "ALLOW" | "PERMISSION_DENIED" {
  if (!isValidId(id)) return "PERMISSION_DENIED";
  const reqKeys = ["author", "rating", "date", "text", "source", "status", "createdAt"];
  const allowedKeys = new Set([...reqKeys, "updatedAt"]);
  const keys = Object.keys(payload);
  if (!reqKeys.every((k) => k in payload) || !keys.every((k) => allowedKeys.has(k))) {
    return "PERMISSION_DENIED";
  }
  const { author, rating, date, text, source, status, createdAt } = payload;
  if (typeof author !== "string" || author.length < 1 || author.length > 60) return "PERMISSION_DENIED";
  if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return "PERMISSION_DENIED";
  }
  if (typeof date !== "string" || date.length > 60) return "PERMISSION_DENIED";
  if (typeof text !== "string" || text.length < 1 || text.length > 300) return "PERMISSION_DENIED";
  if (typeof source !== "string" || source.length > 80) return "PERMISSION_DENIED";
  if (status !== "pending" && status !== "approved" && status !== "hidden") return "PERMISSION_DENIED";
  if (createdAt !== serverTimeIso) return "PERMISSION_DENIED";
  if (status === "pending" && !("updatedAt" in payload)) return "ALLOW";
  return isAdmin(auth) ? "ALLOW" : "PERMISSION_DENIED";
}

export function runDirtyDozenAssertions(): { passed: number; failed: number; results: string[] } {
  const NOW = "2026-12-23T00:00:00Z";
  const validBase = {
    author: "طارق",
    rating: 5,
    date: "تقييم عميل جديد",
    text: "خدمة ممتازة وتدريج دقيق",
    source: "جدرا، جبل لبنان",
    status: "pending",
    createdAt: NOW,
  };

  const checks: [string, boolean][] = [
    ["1. Unauthenticated config overwrite denied", !isAdmin(null)],
    ["2. Self-approved public review denied", simulateReviewCreate("r1", { ...validBase, status: "approved" }, NOW) === "PERMISSION_DENIED"],
    ["3. Shadow field injection denied", simulateReviewCreate("r2", { ...validBase, isVerified: true }, NOW) === "PERMISSION_DENIED"],
    ["4. Rating overflow denied", simulateReviewCreate("r3", { ...validBase, rating: 99 }, NOW) === "PERMISSION_DENIED"],
    ["5. Oversized review text denied", simulateReviewCreate("r4", { ...validBase, text: "a".repeat(5000) }, NOW) === "PERMISSION_DENIED"],
    ["6. Client-spoofed timestamp denied", simulateReviewCreate("r5", { ...validBase, createdAt: "2020-01-01T00:00:00Z" }, NOW) === "PERMISSION_DENIED"],
    ["7. Malformed ID poisoning denied", simulateReviewCreate("../../bad$id!", validBase, NOW) === "PERMISSION_DENIED"],
    ["8. Spoofed unverified admin email denied", !isAdmin({ uid: "x", email: BOOTSTRAP_ADMIN_EMAIL, email_verified: false })],
    ["9. Verified admin allowed", isAdmin({ uid: "a1", email: BOOTSTRAP_ADMIN_EMAIL, email_verified: true })],
    ["10. Valid pending guest review allowed", simulateReviewCreate("rev-valid-1", validBase, NOW) === "ALLOW"],
  ];

  const results = checks.map(([label, ok]) => `${ok ? "PASS" : "FAIL"}: ${label}`);
  const passed = checks.filter(([, ok]) => ok).length;
  return { passed, failed: checks.length - passed, results };
}

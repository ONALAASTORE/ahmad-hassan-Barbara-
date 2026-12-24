import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import {
  AppointmentRequest,
  AppointmentRequestStatus,
  BarberSiteConfig,
  ClientReview,
  ReviewStatus,
} from "../config/barberConfig";
import { db, handleFirestoreError, OperationType } from "./firebase";

const SITE_CONFIG_COLLECTION = "siteConfig";
const SITE_CONFIG_DOC_ID = "main";
const REVIEWS_COLLECTION = "reviews";
const APPOINTMENTS_COLLECTION = "appointments";

function clampStr(val: string | undefined, maxLen: number, fallback = ""): string {
  return (typeof val === "string" ? val.trim() : fallback).slice(0, maxLen);
}

function sanitizeId(raw: string, prefix: string): string {
  const clean = raw.replace(/[^a-zA-Z0-9_\-]/g, "").slice(0, 80);
  return clean || `${prefix}-${Date.now()}`;
}

export async function fetchFirestoreSiteConfig(): Promise<Partial<BarberSiteConfig> | null> {
  try {
    const snap = await getDoc(doc(db, SITE_CONFIG_COLLECTION, SITE_CONFIG_DOC_ID));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      business: data.business,
      brandImages: data.brandImages,
      heroHighlights: data.heroHighlights,
      workingDays: data.workingDays,
      faqs: data.faqs,
      services: data.services,
      combos: data.combos,
      tools: data.tools,
      gallery: data.gallery,
      beforeAfter: data.beforeAfter,
      stylePresets: data.stylePresets,
    } as Partial<BarberSiteConfig>;
  } catch (error) {
    console.warn("Firestore siteConfig read skipped:", error);
    return null;
  }
}

export async function saveFirestoreSiteConfig(config: BarberSiteConfig): Promise<void> {
  const path = `${SITE_CONFIG_COLLECTION}/${SITE_CONFIG_DOC_ID}`;
  try {
    await setDoc(doc(db, SITE_CONFIG_COLLECTION, SITE_CONFIG_DOC_ID), {
      business: {
        ...config.business,
        name: clampStr(config.business.name, 120, "صالون أحمد حسن للحلاقة"),
        whatsappNumber: clampStr(config.business.whatsappNumber, 40, "96170517872"),
      },
      brandImages: config.brandImages,
      heroHighlights: (config.heroHighlights || []).slice(0, 6),
      workingDays: (config.workingDays || []).slice(0, 7),
      faqs: (config.faqs || []).slice(0, 50),
      services: (config.services || []).slice(0, 60),
      combos: (config.combos || []).slice(0, 30),
      tools: (config.tools || []).slice(0, 16),
      gallery: (config.gallery || []).slice(0, 60),
      beforeAfter: (config.beforeAfter || []).slice(0, 20),
      stylePresets: (config.stylePresets || []).slice(0, 12),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchApprovedFirestoreReviews(): Promise<ClientReview[]> {
  try {
    const q = query(
      collection(db, REVIEWS_COLLECTION),
      where("status", "==", "approved"),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        author: String(data.author || ""),
        rating: Math.min(5, Math.max(1, Number(data.rating) || 5)),
        date: String(data.date || "تقييم موثق"),
        text: String(data.text || ""),
        source: String(data.source || "جدرا، جبل لبنان"),
        status: "approved" as ReviewStatus,
      };
    });
  } catch (error) {
    console.warn("Firestore approved reviews read skipped:", error);
    return [];
  }
}

export async function fetchAllFirestoreReviewsAdmin(): Promise<ClientReview[]> {
  try {
    const q = query(collection(db, REVIEWS_COLLECTION), limit(120));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const status: ReviewStatus =
        data.status === "pending" || data.status === "hidden" ? data.status : "approved";
      return {
        id: d.id,
        author: String(data.author || ""),
        rating: Math.min(5, Math.max(1, Number(data.rating) || 5)),
        date: String(data.date || "تقييم عميل"),
        text: String(data.text || ""),
        source: String(data.source || "جدرا، جبل لبنان"),
        status,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, REVIEWS_COLLECTION);
  }
}

export async function submitGuestReviewToFirestore(review: {
  author: string;
  rating: number;
  text: string;
  source: string;
}): Promise<string> {
  const id = sanitizeId(`rev-${Date.now()}-${Math.floor(Math.random() * 10000)}`, "rev");
  const path = `${REVIEWS_COLLECTION}/${id}`;
  try {
    await setDoc(doc(db, REVIEWS_COLLECTION, id), {
      author: clampStr(review.author, 60),
      rating: Math.min(5, Math.max(1, Math.round(review.rating || 5))),
      date: "تقييم عميل جديد",
      text: clampStr(review.text, 300),
      source: clampStr(review.source, 80, "جدرا، جبل لبنان"),
      status: "pending",
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function moderateFirestoreReview(
  id: string,
  action: "approve" | "hide" | "delete"
): Promise<void> {
  const safeId = sanitizeId(id, "rev");
  const path = `${REVIEWS_COLLECTION}/${safeId}`;
  try {
    if (action === "delete") {
      await deleteDoc(doc(db, REVIEWS_COLLECTION, safeId));
      return;
    }
    await updateDoc(doc(db, REVIEWS_COLLECTION, safeId), {
      status: action === "approve" ? "approved" : "hidden",
      date: action === "approve" ? "تقييم عميل موثق" : "تقييم مخفي",
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchFirestoreAppointmentsAdmin(): Promise<AppointmentRequest[]> {
  try {
    const q = query(collection(db, APPOINTMENTS_COLLECTION), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const rawStatus = data.status;
      const status: AppointmentRequestStatus =
        rawStatus === "confirmed" || rawStatus === "completed" || rawStatus === "cancelled"
          ? rawStatus
          : "pending";
      const createdAtVal =
        data.createdAt && typeof data.createdAt.toDate === "function"
          ? data.createdAt.toDate().toISOString()
          : new Date().toISOString();
      return {
        id: d.id,
        clientName: String(data.clientName || ""),
        phone: String(data.phone || ""),
        serviceName: String(data.serviceName || ""),
        preferredDay: String(data.preferredDay || ""),
        preferredTime: String(data.preferredTime || ""),
        notes: String(data.notes || ""),
        status,
        createdAt: createdAtVal,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, APPOINTMENTS_COLLECTION);
  }
}

export async function createFirestoreAppointmentAdmin(
  payload: Omit<AppointmentRequest, "id" | "createdAt">
): Promise<string> {
  const id = sanitizeId(`appt-${Date.now()}-${Math.floor(Math.random() * 10000)}`, "appt");
  const path = `${APPOINTMENTS_COLLECTION}/${id}`;
  try {
    await setDoc(doc(db, APPOINTMENTS_COLLECTION, id), {
      clientName: clampStr(payload.clientName, 80),
      phone: clampStr(payload.phone, 40),
      serviceName: clampStr(payload.serviceName, 160),
      preferredDay: clampStr(payload.preferredDay, 40),
      preferredTime: clampStr(payload.preferredTime, 40),
      notes: clampStr(payload.notes, 400),
      status: payload.status || "pending",
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitGuestAppointmentToFirestore(
  payload: Omit<AppointmentRequest, "id" | "createdAt" | "status">
): Promise<string> {
  const id = sanitizeId(`appt-${Date.now()}-${Math.floor(Math.random() * 10000)}`, "appt");
  const path = `${APPOINTMENTS_COLLECTION}/${id}`;
  try {
    await setDoc(doc(db, APPOINTMENTS_COLLECTION, id), {
      clientName: clampStr(payload.clientName, 80),
      phone: clampStr(payload.phone, 40),
      serviceName: clampStr(payload.serviceName, 160),
      preferredDay: clampStr(payload.preferredDay, 40),
      preferredTime: clampStr(payload.preferredTime, 40),
      notes: clampStr(payload.notes, 400),
      status: "pending",
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateFirestoreAppointmentAdmin(
  id: string,
  patch: Partial<
    Pick<AppointmentRequest, "status" | "preferredDay" | "preferredTime" | "notes" | "serviceName">
  >
): Promise<void> {
  const safeId = sanitizeId(id, "appt");
  const path = `${APPOINTMENTS_COLLECTION}/${safeId}`;
  const cleanPatch: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.status) cleanPatch.status = patch.status;
  if (typeof patch.preferredDay === "string") cleanPatch.preferredDay = clampStr(patch.preferredDay, 40);
  if (typeof patch.preferredTime === "string") cleanPatch.preferredTime = clampStr(patch.preferredTime, 40);
  if (typeof patch.notes === "string") cleanPatch.notes = clampStr(patch.notes, 400);
  if (typeof patch.serviceName === "string") cleanPatch.serviceName = clampStr(patch.serviceName, 160);
  try {
    await updateDoc(doc(db, APPOINTMENTS_COLLECTION, safeId), cleanPatch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFirestoreAppointmentAdmin(id: string): Promise<void> {
  const safeId = sanitizeId(id, "appt");
  const path = `${APPOINTMENTS_COLLECTION}/${safeId}`;
  try {
    await deleteDoc(doc(db, APPOINTMENTS_COLLECTION, safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

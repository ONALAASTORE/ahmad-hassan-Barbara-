export type Language = "en" | "ar";

export interface Service {
  id: string;
  nameEn: string;
  nameAr: string;
  price: number;
  duration: number; // in minutes
  categoryEn: string;
  categoryAr: string;
  descriptionEn: string;
  descriptionAr: string;
  image: string;
  beforeAfterImage?: string;
}

export interface Booking {
  id: string;
  customerName: string;
  phone: string;
  serviceId: string;
  serviceNameEn: string;
  serviceNameAr: string;
  dateTime: string; // ISO string
  timeSlot: string; // e.g., "11:30 AM"
  barberName: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  price: number;
  whatsappSent: boolean;
  notes?: string;
  loyaltyPointsAdded?: boolean;
}

export interface RewardItem {
  id: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  pointsCost: number;
  icon: string;
}

export interface NotificationItem {
  id: string;
  titleEn: string;
  titleAr: string;
  bodyEn: string;
  bodyAr: string;
  timestamp: string;
  type: "reminder" | "offer" | "campaign";
  isRead: boolean;
}

export interface MarketingCampaign {
  id: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  discountPercentage?: number;
  promoCode: string;
  isActive: boolean;
  sentChannels: string[]; // e.g., ["whatsapp", "push", "sms"]
}

export interface ReviewItem {
  id: string;
  customerName: string;
  rating: number; // 1-5
  comment: string;
  commentAr?: string;
  date: string;
  isVerified: boolean;
  rewardClaimed: boolean;
}

export interface AIAgentConfig {
  id: string;
  nameEn: string;
  nameAr: string;
  goalEn: string;
  goalAr: string;
  kpiEn: string;
  kpiAr: string;
  isActive: boolean;
  automationStatusEn: string;
  automationStatusAr: string;
}

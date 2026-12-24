import React, { useEffect } from "react";
import { MotionConfig } from "motion/react";
import BarberAhmadHassanHeaderStrip from "./components/BarberAhmadHassanHeaderStrip";
import AnnouncementBanner from "./components/AnnouncementBanner";
import VirtualSalonWalkthrough from "./components/VirtualSalonWalkthrough";
import MenuSection from "./components/MenuSection";
import BookingRequestSection from "./components/BookingRequestSection";
import ReferralCard from "./components/ReferralCard";
import FaqSection from "./components/FaqSection";
import ShowcaseSection from "./components/ShowcaseSection";
import ReviewsSection from "./components/ReviewsSection";
import FooterSection from "./components/FooterSection";
import FloatingBookButton from "./components/FloatingBookButton";
import Ambient3DBackdrop from "./components/Ambient3DBackdrop";
import AdminPage from "./components/AdminPage";
import OfflineIndicator from "./components/OfflineIndicator";
import { BarberConfigProvider, useBarberConfig } from "./context/BarberConfigContext";
import { PreferencesProvider, usePreferences } from "./context/PreferencesContext";

const WEBSITE_BACKGROUND_IMAGE =
  "/assets/aistudio/938067686_1168138162239264_7815526765408240991_n_f0bc63df.jpg";

function BarberLandingRouter() {
  const { config, route } = useBarberConfig();
  const { motionEnabled } = usePreferences();

  useEffect(() => {
    document.title =
      route === "/admin"
        ? `لوحة الإدارة — ${config.business.name}`
        : `${config.business.name} — ${config.business.locationLabel}`;
  }, [config.business.name, config.business.locationLabel, route]);

  return (
    <MotionConfig reducedMotion={motionEnabled ? "user" : "always"}>
      <div className="relative min-h-screen text-[#111111] font-sans">
        {/* Global Full-Website Real Salon Interior Background */}
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#FFFFFF]"
        >
          <img
            src={WEBSITE_BACKGROUND_IMAGE}
            alt=""
            decoding="async"
            className="w-full h-full object-cover object-center scale-100"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#FFFFFF]/72 via-[#FFFFFF]/66 to-[#FFFFFF]/76" />
        </div>

        {/* 8K DPR-Aware Ambient 3D Gold Light-Dust & Volumetric Beam */}
        <Ambient3DBackdrop />

        {route === "/admin" ? (
          <div className="relative z-10">
            <AdminPage />
          </div>
        ) : (
          <div dir="rtl" lang="ar" className="relative z-10 min-h-screen flex flex-col">
            <BarberAhmadHassanHeaderStrip />
            <AnnouncementBanner />
            <main className="flex-grow">
              <VirtualSalonWalkthrough />
              <MenuSection />
              <BookingRequestSection />
              <ReferralCard />
              <FaqSection />
              <ShowcaseSection />
              <ReviewsSection />
            </main>
            <FooterSection />
            <FloatingBookButton />
          </div>
        )}
        <OfflineIndicator />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <PreferencesProvider>
      <BarberConfigProvider>
        <BarberLandingRouter />
      </BarberConfigProvider>
    </PreferencesProvider>
  );
}

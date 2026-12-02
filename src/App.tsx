import React, { useEffect } from "react";
import Navbar from "./components/Navbar";
import VirtualSalonWalkthrough from "./components/VirtualSalonWalkthrough";
import MenuSection from "./components/MenuSection";
import ShowcaseSection from "./components/ShowcaseSection";
import ReviewsSection from "./components/ReviewsSection";
import FooterSection from "./components/FooterSection";
import FloatingBookButton from "./components/FloatingBookButton";
import AdminPage from "./components/AdminPage";
import { BarberConfigProvider, useBarberConfig } from "./context/BarberConfigContext";

function BarberLandingRouter() {
  const { config, route } = useBarberConfig();

  useEffect(() => {
    document.title =
      route === "/admin"
        ? `لوحة الإدارة — ${config.business.name}`
        : `${config.business.name} — ${config.business.locationLabel}`;
  }, [config.business.name, config.business.locationLabel, route]);

  if (route === "/admin") {
    return <AdminPage />;
  }

  return (
    <div dir="rtl" lang="ar" className="min-h-screen bg-[#FFFFFF] text-[#111111] font-sans flex flex-col">
      <Navbar />
      <main className="flex-grow">
        <VirtualSalonWalkthrough />
        <MenuSection />
        <ShowcaseSection />
        <ReviewsSection />
      </main>
      <FooterSection />
      <FloatingBookButton />
    </div>
  );
}

export default function App() {
  return (
    <BarberConfigProvider>
      <BarberLandingRouter />
    </BarberConfigProvider>
  );
}

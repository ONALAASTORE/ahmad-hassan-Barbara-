import React, { useState } from "react";
import { motion } from "motion/react";
import { Phone, MapPin, Clock, Copy, Check, ExternalLink, Calendar, MessageSquare } from "lucide-react";
import { Language } from "../types";
import { getTranslation } from "../utils/translations";

interface ContactSectionProps {
  lang: Language;
  onOpenBookingModal: () => void;
}

export default function ContactSection({ lang, onOpenBookingModal }: ContactSectionProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = () => {
    navigator.clipboard.writeText("Ahmad Hassan Barber, JCH2+43, Jadra, Lebanon");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="py-8 px-4 max-w-7xl mx-auto text-white" id="brand-contacts-section">
      
      {/* Title Header */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-center mb-10"
      >
        <h2 className="font-serif text-3xl font-extrabold text-[#D4AF37] tracking-wider uppercase">
          {getTranslation(lang, "contactTitle")}
        </h2>
        <span className="text-xs font-mono text-white/40 tracking-[0.3em] uppercase block mt-1">
          {lang === "ar" ? "تفضل بزيارتنا لقضاء وقت العناية والراحة أو اتصل بنا" : "Easy access routes and bookings slots for your peace of mind"}
        </span>
        <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent mx-auto mt-4" />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Side: Business Information details card */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          
          {/* Main Info Card */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="bg-zinc-950/80 border border-white/10 rounded-2xl p-6 md:p-8 shadow-2xl space-y-6 text-left relative overflow-hidden luxury-card-glow" 
            id="contacts-info-card"
          >
            <div className="absolute right-0 top-0 w-24 h-24 bg-[#D4AF37]/5 rounded-full blur-2xl" />

            <div className="space-y-1">
              <h3 className="font-sans text-[#D4AF37] font-semibold text-xs tracking-widest uppercase">
                {lang === "ar" ? "أهلاً وسهلاً بك" : "THE GROOMING EXPERIENCE"}
              </h3>
              <h2 className="text-2xl font-black text-white font-serif">
                Ahmad Hassan Barber
              </h2>
            </div>

            <div className="space-y-4 pt-2">
              {/* Address detail */}
              <div className="flex gap-4 items-start">
                <div className="p-3 bg-black rounded-xl border border-[#D4AF37]/15 text-[#D4AF37] mt-0.5">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <span className="text-[10px] font-mono text-white/40 uppercase block">
                    {getTranslation(lang, "address")}
                  </span>
                  <p className="text-sm font-medium text-white/90 mt-0.5 leading-snug">
                    {getTranslation(lang, "addressValue")}
                  </p>
                  <button
                    onClick={handleCopyAddress}
                    className="mt-1 text-[11px] font-mono text-[#D4AF37] hover:text-white flex items-center gap-1 transition-colors block cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? (lang === "ar" ? "تم نسخ العنوان!" : "Address Copied!") : getTranslation(lang, "copyAddress")}</span>
                  </button>
                </div>
              </div>

              {/* Phone detail */}
              <div className="flex gap-4 items-start">
                <div className="p-3 bg-black rounded-xl border border-[#D4AF37]/15 text-[#D4AF37] mt-0.5">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-white/40 uppercase block">
                    {getTranslation(lang, "phone")}
                  </span>
                  <a
                    href="tel:+96170517872"
                    className="text-base font-bold text-white hover:text-[#D4AF37] block mt-0.5 transition-colors"
                  >
                    +961 70 517 872
                  </a>
                </div>
              </div>

              {/* Working hours */}
              <div className="flex gap-4 items-start">
                <div className="p-3 bg-black rounded-xl border border-[#D4AF37]/15 text-[#D4AF37] mt-0.5">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-white/40 uppercase block">
                    {getTranslation(lang, "workingHoursTitle")}
                  </span>
                  <span className="text-sm font-semibold text-white/90 block mt-0.5">
                    {getTranslation(lang, "workingHoursToday")}
                  </span>
                  <span className="text-xs text-white/40 font-light block mt-0.5">
                    {lang === "ar" ? "طوال أيام الأسبوع بلا استثناء" : "All week round for non-stop convenience"}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Core Action triggers deck */}
          <div className="grid grid-cols-2 gap-4">
            <motion.a
              href="https://wa.me/96170517872?text=Hello%20Ahmad%20Hassan%20Barber!%20I%20would%20like%20to%20book%20a%20grooming%20appointment."
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="p-4 bg-green-600/10 hover:bg-green-600/20 border border-green-500/20 hover:border-green-500 text-white font-semibold text-xs rounded-2xl flex flex-col items-center justify-center gap-2 transition-all text-center shadow-lg hover:text-white"
            >
              <MessageSquare className="w-6 h-6 text-green-400 hover:text-white" />
              <span>{getTranslation(lang, "whatsappUs")}</span>
            </motion.a>

            <motion.button
              onClick={onOpenBookingModal}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="p-4 bg-[#D4AF37]/10 hover:bg-[#D4AF37] border border-[#D4AF37]/20 hover:border-[#D4AF37] text-white hover:text-black font-semibold text-xs rounded-2xl flex flex-col items-center justify-center gap-2 transition-all text-center shadow-lg cursor-pointer"
            >
              <Calendar className="w-6 h-6 text-[#D4AF37] hover:text-black" />
              <span>{getTranslation(lang, "bookNow")}</span>
            </motion.button>
          </div>

        </div>

        {/* Right Side: Google Maps embedded card */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-7 flex flex-col"
        >
          <div className="bg-[#0b0b0b] border border-white/10 hover:border-[#D4AF37]/40 rounded-3xl overflow-hidden p-2 flex-grow shadow-2xl relative h-[380px] lg:h-auto luxury-card-glow" id="maps-card-wrapper">
            
            {/* Live Google Map iframe targeting Jadra Coast Lebanon coordinates */}
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3319.497554988463!2d35.43781747683935!3d33.624765373322194!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x151ee189b88265b5%3A0x67396a56e07ccba2!2sJadra%20Beach!5e0!3m2!1sen!2slb!4v1703000000000!5m2!1sen!2slb"
              className="w-full h-full rounded-2xl border border-white/5 opacity-80 hover:opacity-100 transition-opacity duration-300"
              style={{ border: 0 }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Ahmad Hassan Barber Google Map Navigation"
              id="google-maps-embedded-frame"
            />

            {/* Quick map helper chip */}
            <a
              href="https://maps.google.com/?q=JCH2%2B43,+Jadra,+Chouf,+Lebanon"
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-6 left-6 bg-zinc-950/90 hover:bg-zinc-900 border border-[#D4AF37]/30 text-[#D4AF37] hover:text-white text-[10px] font-mono tracking-widest uppercase px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-1.5 backdrop-blur-md transition-all active:scale-95"
            >
              <span>{getTranslation(lang, "viewOnMap")}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </motion.div>

      </div>

    </div>
  );
}

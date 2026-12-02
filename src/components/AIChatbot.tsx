import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, X, Bot, Sparkles, PhoneCall, Calendar } from "lucide-react";
import { Language, Booking } from "../types";
import { getTranslation } from "../utils/translations";

interface AIChatbotProps {
  lang: Language;
  onOpenBookingModal: (serviceId?: string) => void;
  userProfile: { name: string; points: number; tier: string };
}

interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: Date;
}

export default function AIChatbot({ lang, onOpenBookingModal, userProfile }: AIChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMsg, setInputMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasNewMessage, setHasNewMessage] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initial welcome message based on language
  useEffect(() => {
    const welcomeEn = `Welcome ${userProfile.name || "Guest"} to the Ahmad Hassan Barber VIP Suite! ✨ I am your personal AI Grooming Agent. I can immediately help you find available gold slots, recommend style packages like our famous "Masterpiece VIP Grooming Ritual", or send you a WhatsApp booking confirmation. What service are you looking for today?`;
    const welcomeAr = `أهلاً بك يا ${userProfile.name || "عزيزنا الكابتن"} في صالون أحمد حسن الملكي! ✨ أنا مساعدك الشخصي لتنسيق الحجوزات. يمكنني مساعدتك فوراً في العثور على أنسب الأوقات المتاحة للحلاقة الفاخرة، أو تصميم باقة تناسب مظهرك كباقة العناية الملكية الـ VIP. ما هي الخدمة التي ترغب بها اليوم؟`;

    setMessages([
      {
        id: "welcome",
        role: "model",
        content: lang === "ar" ? welcomeAr : welcomeEn,
        timestamp: new Date()
      }
    ]);
  }, [lang, userProfile.name]);

  // Handle scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputMsg;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      role: "user",
      content: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    if (!customText) setInputMsg("");
    setIsLoading(true);

    try {
      const chatHistory = messages.map(m => ({
        role: m.role,
        content: m.content
      }));
      chatHistory.push({ role: "user", content: textToSend });

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: chatHistory,
          userProfile
        })
      });

      if (!response.ok) {
        throw new Error("API dispatch error");
      }

      const data = await response.json();
      
      setMessages(prev => [...prev, {
        id: Math.random().toString(),
        role: "model",
        content: data.reply,
        timestamp: new Date()
      }]);
    } catch (error) {
      console.error(error);
      const fallbackEn = "Thank you! To finalize your schedule immediately, click 'Book Appointment' above or drop Ahmad a WhatsApp message on +961 70 517 872!";
      const fallbackAr = "تسلم! لتأكيد موعدك فوراً وحجز مقعدك، تفضل بالضغط على زر 'حجز موعد جديد' في الأعلى أو راسل الكابتن أحمد مباشرة على الواتساب +961 70 517 872!";
      
      setMessages(prev => [...prev, {
        id: Math.random().toString(),
        role: "model",
        content: lang === "ar" ? fallbackAr : fallbackEn,
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = (topic: string) => {
    let promptText = "";
    if (lang === "ar") {
      if (topic === "reserve") promptText = "أرغب بحجز موعد جديد اليوم أو غداً، ما هي الأوقات المتاحة؟";
      if (topic === "vip") promptText = "أخبرني بالمزيد عن باقة العناية الملكية الكاملة VIP وماذا تشمل؟";
      if (topic === "hours") promptText = "ما هي ساعات عمل الصالون وموقعكم في جدرا؟";
    } else {
      if (topic === "reserve") promptText = "I want to reserve an appointment today or tomorrow, what slots are free?";
      if (topic === "vip") promptText = "What does the Masterpiece VIP Grooming Ritual include and how much is it?";
      if (topic === "hours") promptText = "What are your exact opening hours and spot location?";
    }
    handleSendMessage(promptText);
  };

  return (
    <>
      {/* Floating Button with gold ring */}
      <button
        onClick={() => {
          setIsOpen(!isOpen);
          setHasNewMessage(false);
        }}
        className="fixed bottom-6 right-6 z-50 flex items-center justify-center p-4 bg-gradient-to-r from-black to-zinc-900 border-2 border-[#D4AF37] rounded-full shadow-[0_0_20px_rgba(212,175,55,0.4)] hover:scale-105 active:scale-95 transition-transform"
        id="ai-floating-trigger"
        aria-label="Chat with Booking Agent"
      >
        <span className="relative flex h-3 w-3 mr-1">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D4AF37] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-[#D4AF37]"></span>
        </span>
        <MessageSquare className="w-6 h-6 text-[#D4AF37]" />
      </button>

      {/* Chat Drawers panels */}
      {isOpen && (
        <div
          className="fixed bottom-24 right-4 md:right-8 z-50 w-[92vw] md:w-[420px] h-[550px] flex flex-col bg-zinc-950/95 border border-[#D4AF37]/30 rounded-2xl shadow-[0_12px_45px_rgba(0,0,0,0.9)] backdrop-blur-xl overflow-hidden animate-fade-in"
          id="ai-chat-drawer"
        >
          {/* Header Glassmorphism */}
          <div className="flex items-center justify-between p-4 bg-gradient-to-b from-black to-zinc-900 border-b border-[#D4AF37]/20">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-[#D4AF37]/10 to-transparent border border-[#D4AF37]/30 rounded-lg">
                <Bot className="w-5 h-5 text-[#D4AF37]" />
              </div>
              <div className="text-left">
                <h3 className="font-sans text-sm font-semibold text-white tracking-wide">
                  {lang === "ar" ? "وكيل الحجوزات الآلي" : "AI Booking Butler"}
                </h3>
                <span className="text-[10px] font-mono text-[#D4AF37] uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5 animate-spin-slow" />
                  {lang === "ar" ? "نشط - متصل بـ ميكرو الفوري" : "Active - Gold Conversions"}
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 px-2.5 bg-zinc-900 border border-white/10 rounded-md text-white/60 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Body */}
          <div
            ref={scrollRef}
            className="flex-1 p-4 overflow-y-auto space-y-4 scrollbar-thin scrollbar-thumb-zinc-800"
            id="chat-messages-container"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start animate-slide-up"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm tracking-wide ${
                    m.role === "user"
                      ? "bg-[#D4AF37] text-black font-medium rounded-tr-none"
                      : "bg-zinc-900 border border-white/5 text-white/90 rounded-tl-none leading-relaxed"
                  }`}
                  style={{ direction: lang === "ar" ? "rtl" : "ltr" }}
                >
                  <p className="whitespace-pre-wrap">{m.content}</p>
                  <span
                    className={`block mt-1 text-[9px] ${
                      m.role === "user" ? "text-black/60" : "text-white/40"
                    }`}
                  >
                    {m.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-zinc-900 border border-white/5 rounded-2xl rounded-tl-none px-4 py-3 text-sm text-white/50 flex items-center gap-2">
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D4AF37] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D4AF37]"></span>
                  </span>
                  {lang === "ar" ? "الوكيل يحلل المواعيد..." : "Agent thinking..."}
                </div>
              </div>
            )}
          </div>

          {/* Quick Suggestions Cards */}
          <div className="px-4 py-2 border-t border-white/5 bg-zinc-950 flex gap-2 overflow-x-auto scrollbar-none select-none">
            <button
              onClick={() => handleQuickAction("reserve")}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 border border-[#D4AF37]/30 text-[#D4AF37] text-xs rounded-full hover:bg-[#D4AF37]/10 transition-colors"
            >
              <Calendar className="w-3.5 h-3.5" />
              {lang === "ar" ? "حجز موعد تلقائي" : "Suggest Slots"}
            </button>
            <button
              onClick={() => handleQuickAction("vip")}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 border border-white/10 text-white/80 text-xs rounded-full hover:bg-zinc-800 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              {lang === "ar" ? "باقة VIP" : "The VIP Ritual"}
            </button>
            <button
              onClick={() => handleQuickAction("hours")}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 border border-white/10 text-white/80 text-xs rounded-full hover:bg-zinc-800 transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              {lang === "ar" ? "الموقع وأوقات العمل" : "Hours & Map"}
            </button>
          </div>

          {/* Action Footer typing */}
          <div className="p-3 bg-zinc-950 border-t border-white/5 flex gap-2">
            <input
              type="text"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder={lang === "ar" ? "اكتب رسالة للصالون الملكي..." : "Type a luxury grooming prompt..."}
              className="flex-grow bg-zinc-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              style={{ direction: lang === "ar" ? "rtl" : "ltr" }}
              id="ai-chat-input"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={!inputMsg.trim() || isLoading}
              className="p-3 bg-gradient-to-r from-[#D4AF37] to-[#B89025] text-black font-semibold rounded-xl hover:opacity-90 active:scale-95 disabled:opacity-50 transition-all flex items-center justify-center"
              id="ai-send-btn"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

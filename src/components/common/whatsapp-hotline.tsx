"use client";

import { useState } from "react";
import Image from "next/image";
import { MessageCircle, X, ArrowUpRight } from "lucide-react";

export function WhatsAppHotline() {
  const [isOpen, setIsOpen] = useState(false);
  const phoneNumber = "918885640260";
  const defaultMessage = encodeURIComponent(
    "Hi Happigo! I want to know more about booking a celebration space in Vijayawada."
  );
  const waUrl = `https://wa.me/${phoneNumber}?text=${defaultMessage}`;

  return (
    <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-30 flex flex-col items-end print:hidden">
      {/* Expanded Quick Card */}
      {isOpen && (
        <div className="mb-3 w-80 rounded-3xl border border-emerald-100 bg-white p-5 shadow-2xl shadow-emerald-900/15 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className="relative flex h-11 w-11 shrink-0 overflow-hidden rounded-2xl border-2 border-emerald-500 shadow-md shadow-emerald-500/25">
                <Image
                  src="/brand/happigowhatsappdp.png"
                  alt="Happigo WhatsApp"
                  fill
                  className="object-cover"
                />
                <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />
                </span>
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-slate-900">Happigo Official Support</h4>
                <p className="text-[11px] font-semibold text-emerald-600">Online · Instant Reply</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-600">
            Have questions about private 4K mini theatres, banquet halls, or custom celebration packages? Chat directly with our Vijayawada team!
          </p>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] px-4 py-2.5 text-xs font-black text-white shadow-md shadow-emerald-500/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>Start WhatsApp Chat</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <p className="mt-2 text-center text-[10px] text-slate-400 font-medium">
            Hotline: +91 88856 40260
          </p>
        </div>
      )}

      {/* Main Floating Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group relative flex items-center gap-2.5 rounded-full bg-[#25D366] hover:bg-[#20bd5a] px-3.5 py-2.5 text-white shadow-xl shadow-emerald-600/30 transition-all hover:scale-105 active:scale-95 cursor-pointer"
        aria-label="Chat on WhatsApp"
      >
        <div className="relative h-7 w-7 overflow-hidden rounded-full border border-white/60">
          <Image
            src="/brand/happigowhatsappdp.png"
            alt="Happigo"
            fill
            className="object-cover"
          />
        </div>
        <span className="hidden sm:inline text-xs font-black tracking-wide">
          {isOpen ? "Close Help" : "Chat on WhatsApp"}
        </span>
      </button>
    </div>
  );
}

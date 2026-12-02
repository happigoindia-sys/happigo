"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  DEFAULT_HERO_SLIDES,
  type BannerSlide,
} from "@/lib/promotions/default-banners";

export function HeroBannerCarousel({ slides }: { slides?: BannerSlide[] }) {
  const activeSlides = slides && slides.length > 0 ? slides : DEFAULT_HERO_SLIDES;
  const [active, setActive] = useState(0);

  const safeIndex = active % activeSlides.length;

  const next = useCallback(() => {
    setActive((prev) => (prev + 1) % activeSlides.length);
  }, [activeSlides.length]);

  const prev = useCallback(() => {
    setActive((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  }, [activeSlides.length]);

  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const timer = setInterval(next, 5500);
    return () => clearInterval(timer);
  }, [next, activeSlides.length]);

  const prevIdx = (safeIndex - 1 + activeSlides.length) % activeSlides.length;
  const nextIdx = (safeIndex + 1) % activeSlides.length;
  const current = activeSlides[safeIndex];

  const trackClick = (slide: BannerSlide) => {
    if (!slide.isPromoted) return;
    try {
      fetch(`/api/promotions/${encodeURIComponent(slide.id)}/click`, {
        method: "POST",
        keepalive: true,
      }).catch(() => {});
    } catch {
      // Ignore tracking errors
    }
  };

  return (
    <section className="relative w-full bg-[#EBEBEB] py-2.5 overflow-hidden select-none">
      <div className="relative mx-auto flex max-w-[1440px] items-center justify-center">
        {/* Left Peeking Slide */}
        <div
          onClick={prev}
          className="hidden xl:block relative -ml-32 mr-3 h-[285px] w-[180px] shrink-0 overflow-hidden rounded-[10px] opacity-80 hover:opacity-100 cursor-pointer transition"
        >
          <Image
            src={activeSlides[prevIdx].image}
            alt={activeSlides[prevIdx].rightTitle}
            fill
            sizes="180px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2A1408]/90 via-black/40 to-black/50" />
        </div>

        {/* Center Main Active Banner */}
        <div className="relative w-full max-w-[1240px] px-3 sm:px-4 xl:px-0">
          <div className="relative h-[250px] sm:h-[290px] w-full overflow-hidden rounded-[10px] bg-[#141416] shadow-md">
            <div className="grid h-full grid-cols-1 md:grid-cols-12">
              {/* Left Brand Promo Block */}
              <div
                className={`relative z-10 col-span-1 md:col-span-5 flex flex-col justify-center bg-gradient-to-br ${current.leftBg} px-6 sm:px-9 py-5 text-white`}
              >
                <div className="pointer-events-none hidden md:flex absolute right-0 top-0 bottom-0 w-3 flex-col justify-between py-2">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <span
                      key={i}
                      className="h-2.5 w-2.5 -mr-1 rounded-l-full bg-[#FF6A00]/30"
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2.5 mb-2 flex-wrap">
                  <Image
                    src="/brand/happigo-symbol-clean.png"
                    alt="Happigo"
                    width={32}
                    height={26}
                    style={{ width: "auto" }}
                    className="h-6 sm:h-7 object-contain"
                  />
                  <span className="text-lg sm:text-xl font-black tracking-tight text-white">
                    Happi<span className="text-[#FF6A00]">go</span>
                  </span>
                  <span className="rounded bg-[#FF6A00]/20 border border-[#FF6A00]/40 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#FFA726] uppercase">
                    {current.brandTag}
                  </span>
                  {current.isPromoted && (
                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-zinc-300">
                      Promoted
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-[30px] font-bold tracking-tight text-white leading-tight mt-1">
                  {current.headline}
                </h1>
                <p className="text-xs sm:text-sm font-medium text-orange-200/90 tracking-wide mt-1">
                  {current.offerLine}
                </p>

                <div className="mt-4 sm:mt-5 flex items-center gap-3">
                  <Link
                    href={current.ctaHref}
                    onClick={() => trackClick(current)}
                    className="inline-flex items-center justify-center rounded-[5px] bg-[#FF6A00] hover:bg-[#E65100] px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-600/30 transition active:scale-95"
                  >
                    {current.ctaText}
                  </Link>
                  <a
                    href="https://wa.me/918885640260?text=Hi%20Happigo!%20I%20want%20to%20book%20a%20celebration%20space"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden sm:inline-flex items-center justify-center rounded-[5px] border border-white/25 bg-white/10 hover:bg-white/20 px-4 py-2.5 text-xs font-semibold text-white transition"
                  >
                    WhatsApp Help
                  </a>
                </div>

                <p className="mt-2.5 text-[10px] text-zinc-400">{current.footnote}</p>
              </div>

              {/* Right Cinematic Venue Showcase */}
              <div className="relative hidden md:block md:col-span-7 h-full overflow-hidden">
                <Image
                  src={current.image}
                  alt={current.rightTitle}
                  fill
                  sizes="(max-width: 1280px) 60vw, 760px"
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#141416] via-[#141416]/30 to-black/25" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-8">
                  <p className="text-[11px] font-semibold tracking-[0.28em] text-[#FFA726] uppercase mb-1.5">
                    {current.isPromoted
                      ? "FEATURED PARTNER · VIJAYAWADA"
                      : "HAPPIGO EXCLUSIVE · VIJAYAWADA"}
                  </p>
                  <h2 className="text-4xl lg:text-5xl font-black tracking-[0.12em] text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)] uppercase">
                    {current.rightTitle}
                  </h2>
                  <p className="mt-2 text-xs font-medium tracking-[0.2em] text-zinc-200 uppercase">
                    {current.rightSubtitle}
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Center Pagination Dots */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
              {activeSlides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActive(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === safeIndex ? "w-5 bg-[#FF6A00]" : "w-2 bg-white/60 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right Peeking Slide */}
        <div
          onClick={next}
          className="hidden xl:block relative ml-3 -mr-32 h-[285px] w-[180px] shrink-0 overflow-hidden rounded-[10px] opacity-80 hover:opacity-100 cursor-pointer transition"
        >
          <Image
            src={activeSlides[nextIdx].image}
            alt={activeSlides[nextIdx].rightTitle}
            fill
            sizes="180px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-[#2A1408]/90 via-black/40 to-black/50" />
        </div>

        {/* Left & Right Carousel Navigation Chevrons */}
        <button
          type="button"
          onClick={prev}
          aria-label="Previous banner"
          className="absolute left-0 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-r-md bg-black/45 hover:bg-[#FF6A00] text-white transition cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={next}
          aria-label="Next banner"
          className="absolute right-0 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-l-md bg-black/45 hover:bg-[#FF6A00] text-white transition cursor-pointer"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}

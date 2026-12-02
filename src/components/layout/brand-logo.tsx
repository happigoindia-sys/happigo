import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  variant?: "header" | "footer" | "hero" | "mark" | "admin";
  showTagline?: boolean;
}

export function BrandMark({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <div
      style={{ width: size, height: size }}
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1 shadow-xs border border-orange-100",
        className
      )}
    >
      <Image
        src="/brand/happigo-symbol-clean.png"
        alt="Happigo"
        width={size * 2}
        height={size * 2}
        className="h-full w-full object-contain"
        priority
      />
    </div>
  );
}

export function BrandLogo({
  className,
  variant = "header",
  showTagline = true,
}: BrandLogoProps) {
  const isFooter = variant === "footer";
  const isDark = variant === "admin";
  const isHero = variant === "hero";

  if (variant === "mark") {
    return <BrandMark size={isHero ? 48 : isFooter ? 40 : 38} className={className} />;
  }

  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5 transition-opacity hover:opacity-95", className)}
      aria-label="Happigo - Find It. Book It. Go."
    >
      <div className="relative flex shrink-0 items-center overflow-hidden">
        <Image
          src="/brand/happigo-symbol-clean.png"
          alt="Happigo Symbol"
          width={42}
          height={34}
          priority
          className="h-9 w-auto object-contain"
        />
      </div>
      <div className="flex flex-col">
        <span className={cn(
          "font-sans font-black tracking-tight text-slate-900 leading-none",
          isDark && "text-white",
          isHero ? "text-2xl" : "text-xl"
        )}>
          Happigo
        </span>
        {showTagline && (
          <span className="text-[9px] font-bold text-[#FF6A00] tracking-wider uppercase mt-0.5">
            Find It. Book It. Go.
          </span>
        )}
      </div>
    </Link>
  );
}

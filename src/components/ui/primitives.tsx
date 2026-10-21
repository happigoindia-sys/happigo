import { cn } from "@/lib/utils";

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}) {
  const styles = {
    primary:
      "bg-gradient-to-r from-rose-600 via-rose-500 to-red-600 text-white font-semibold shadow-sm shadow-rose-600/25 hover:brightness-105 active:scale-[0.98] transition border border-rose-500/30",
    secondary:
      "bg-slate-900 text-white font-medium hover:bg-slate-800 active:scale-[0.98] transition shadow-sm",
    outline:
      "border border-slate-200 bg-white text-slate-800 font-medium hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] transition",
    ghost: "text-slate-700 hover:bg-slate-100/80 active:scale-[0.98] transition",
    danger: "bg-red-600 text-white font-medium hover:bg-red-700 transition shadow-sm",
  }[variant];

  const sizeStyles = {
    sm: "h-9 px-3.5 text-xs rounded-xl",
    md: "h-11 px-5 text-sm rounded-2xl",
    lg: "h-13 px-7 text-base rounded-2xl",
  }[size];

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 cursor-pointer select-none disabled:opacity-50 disabled:pointer-events-none transition-all",
        styles,
        sizeStyles,
        className,
      )}
      {...props}
    />
  );
}

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-2xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10",
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-28 w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10",
        className,
      )}
      {...props}
    />
  );
}

export function Select({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-11 w-full rounded-2xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10",
        className,
      )}
      {...props}
    />
  );
}

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[var(--shadow)] transition hover:shadow-[var(--shadow-lg)]",
        className,
      )}
      {...props}
    />
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "ok" | "warn" | "accent" | "hot";
  className?: string;
}) {
  const map = {
    neutral: "bg-slate-100 text-slate-700 border-slate-200",
    ok: "bg-emerald-50 text-emerald-700 border-emerald-200/60 font-semibold",
    warn: "bg-amber-50 text-amber-800 border-amber-200/60 font-semibold",
    accent: "bg-rose-50 text-rose-700 border-rose-200/70 font-semibold",
    hot: "bg-gradient-to-r from-rose-500 to-red-600 text-white font-bold shadow-xs",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide",
        map[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
      <p className="text-lg font-bold text-slate-900">{title}</p>
      <p className="mt-2 text-sm text-slate-500">{body}</p>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-2xl bg-slate-200/70", className)} />;
}

export function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "CONFIRMED" || status === "APPROVED" || status === "CAPTURED" || status === "PUBLISHED"
      ? "ok"
      : status === "HELD" || status === "PAYMENT_PENDING" || status === "PENDING_REVIEW"
        ? "warn"
        : status === "CANCELLED" || status === "REJECTED" || status === "FAILED"
          ? "neutral"
          : "accent";
  return <Badge tone={tone as any}>{status.replaceAll("_", " ")}</Badge>;
}

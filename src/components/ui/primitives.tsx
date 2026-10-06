import { cn } from "@/lib/utils";

export function Button({
  className,
  variant = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
}) {
  const styles = {
    primary: "bg-accent text-white hover:bg-[#7c2d12]",
    secondary: "bg-ink text-white hover:bg-black",
    ghost: "border border-line bg-surface hover:bg-accent-soft",
    danger: "bg-red-700 text-white",
  }[variant];
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm font-medium disabled:opacity-50",
        styles,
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
        "h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-accent",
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
        "min-h-28 w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-accent",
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
        "h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-accent",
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
      className={cn("rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow)]", className)}
      {...props}
    />
  );
}

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "ok" | "warn" | "accent" }) {
  const map = {
    neutral: "bg-stone-100 text-stone-700",
    ok: "bg-emerald-50 text-emerald-800",
    warn: "bg-amber-50 text-amber-800",
    accent: "bg-accent-soft text-accent",
  };
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-medium", map[tone])}>
      {children}
    </span>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line px-6 py-16 text-center">
      <p className="text-lg font-medium">{title}</p>
      <p className="mt-2 text-sm text-muted">{body}</p>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-stone-200", className)} />;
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
  return <Badge tone={tone as "ok"}>{status.replaceAll("_", " ")}</Badge>;
}

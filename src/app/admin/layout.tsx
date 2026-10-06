import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { Shield, ArrowLeft } from "lucide-react";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/admin");
  }
  if (user.role !== "PLATFORM_ADMIN") {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-stone-100/70">
      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="flex items-center gap-2">
              <span className="flex items-center gap-1 rounded-lg bg-red-700 px-2.5 py-1 text-xs font-semibold text-white">
                <Shield className="h-3.5 w-3.5" /> Platform Admin
              </span>
              <span className="font-semibold text-ink text-sm sm:text-base">Party Venue Vijayawada</span>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/" className="inline-flex items-center gap-1 text-xs text-muted hover:text-ink">
              <ArrowLeft className="h-3.5 w-3.5" /> Marketplace
            </Link>
            <span className="text-xs font-medium text-stone-600 border-l border-line pl-3">
              {user.name} ({user.email})
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}

import Link from "next/link";
import Image from "next/image";
import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { AdminPasswordSetup, AdminSecurityButton } from "./admin-password-setup";

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "PLATFORM_ADMIN") {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#222222]">
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="flex items-center gap-3">
              <Image
                src="/brand/happigo-logo-clean.png"
                alt="Happigo"
                width={136}
                height={33}
                style={{ width: "auto" }}
                className="h-8 object-contain"
                priority
              />
              <span className="rounded bg-orange-100 border border-orange-200 px-2.5 py-0.5 text-[11px] font-bold text-[#FF6A00] uppercase tracking-wider">
                Admin
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <a
              href="https://happigo.in"
              className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-[#FF6A00] transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Marketplace
            </a>
            <span className="hidden md:inline text-xs font-medium text-zinc-600 border-l border-zinc-200 pl-3">
              {user.name}
            </span>
            {!user.mustChangePassword && (
              <AdminSecurityButton email={user.email} name={user.name} />
            )}
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
        {user.mustChangePassword ? (
          <AdminPasswordSetup email={user.email} name={user.name} forced />
        ) : (
          children
        )}
      </main>
    </div>
  );
}

import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "700", "900"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "Happigo · Find It. Book It. Go.",
    template: "%s · Happigo",
  },
  description:
    "Find It. Book It. Go. Discover and book celebration halls, birthday spaces, private theatres, and entertainment across Vijayawada.",
  icons: {
    icon: "/brand/happigowebsitefavicon.png",
    shortcut: "/brand/happigowebsitefavicon.png",
    apple: "/brand/happigowebsitefavicon.png",
  },
  openGraph: {
    title: "Happigo",
    description: "Find It. Book It. Go. Vijayawada's premier celebration & entertainment booking platform.",
    locale: "en_IN",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${roboto.variable} h-full`}
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col font-sans antialiased text-[#111111] bg-[#FAFAFA] selection:bg-[#FF6A00] selection:text-white"
        suppressHydrationWarning
      >
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}

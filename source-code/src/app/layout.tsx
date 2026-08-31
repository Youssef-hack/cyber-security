import type { Metadata, Viewport } from "next";
import { Changa, IBM_Plex_Sans_Arabic, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const changa = Changa({
  subsets: ["arabic", "latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-changa",
  display: "swap",
});

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono-code",
  display: "swap",
});

export const metadata: Metadata = {
  title: "الدرع السيبراني — CyberShield Academy",
  description:
    "أكاديمية تدريب الأمن السيبراني: منهج تعليمي حقيقي من خمسة مسارات، تحديات CTF متدرجة الصعوبة، ومختبر طرفية تفاعلي.",
  keywords: ["الأمن السيبراني", "CTF", "اختبار الاختراق", "تعلم الأمن", "لينكس", "تشفير"],
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#04070b",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body
        className={`${changa.variable} ${plexArabic.variable} ${plexMono.variable} antialiased bg-void text-slate-300 font-sans`}
      >
        {children}
      </body>
    </html>
  );
}

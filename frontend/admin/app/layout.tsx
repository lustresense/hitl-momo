import type { Metadata } from "next";
import localFont from "next/font/local";
import { AuthProvider } from "@/lib/auth";
import "./globals.css";

const bowlby = localFont({
  src: "./fonts/BowlbyOne-Regular.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-head",
  display: "swap",
});

const hanken = localFont({
  src: "./fonts/HankenGrotesk-Variable.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-body",
  display: "swap",
});

const basePath = process.env.NEXT_BASE_PATH || "";

export const metadata: Metadata = {
  title: "Dashboard Admin & Guru · Sketchbook Universe",
  description: "Kelola sekolah, kelas, dan pantau keputusan murid terhadap tebakan AI.",
  icons: {
    icon: [
      { url: `${basePath}/icon-light.svg`, type: "image/svg+xml", media: "(prefers-color-scheme: light)" },
      { url: `${basePath}/icon-dark.svg`, type: "image/svg+xml", media: "(prefers-color-scheme: dark)" },
    ],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${bowlby.variable} ${hanken.variable}`}>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}

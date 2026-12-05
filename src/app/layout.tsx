import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AutoRefreshUpdater } from "@/components/AutoRefreshUpdater";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "SI-PENDIK: Sistem Perizinan Satuan Pendidikan",
  description:
    "SI-PENDIK: Sistem Perizinan Satuan Pendidikan — Pembuatan SK Izin Pendirian dan SK Izin Operasional Satuan Pendidikan PAUD, TK, SD, SMP Negeri dan Swasta Dinas Pendidikan Kabupaten Nunukan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased bg-[#F4F5F7] text-[#111315]">
        {children}
        <AutoRefreshUpdater />
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AutoRefreshUpdater } from "@/components/AutoRefreshUpdater";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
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
    <html lang="id" className={plusJakarta.variable}>
      <body className="font-sans antialiased bg-slate-50 text-slate-900">
        {children}
        <AutoRefreshUpdater />
      </body>
    </html>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  School,
  Settings,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Inbox,
  Globe,
} from "lucide-react";
import { useState } from "react";
import type { SessionUser } from "@/lib/auth";
import { ROLE_META } from "@/lib/constants";

const NAV_ITEMS: {
  href: string;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
}[] = [
  { href: "/dashboard", label: "Dasbor Utama", shortLabel: "Dasbor", icon: LayoutDashboard },
  { href: "/permohonan-masuk", label: "Permohonan Masuk", shortLabel: "Permohonan", icon: Inbox },
  { href: "/sk", label: "Arsip & Kelola SK", shortLabel: "Arsip SK", icon: FileText },
  { href: "/sekolah", label: "Satuan Pendidikan", shortLabel: "Sekolah", icon: School },
  { href: "/pengaturan", label: "Pengaturan & Template", shortLabel: "Pengaturan", icon: Settings },
  { href: "/permohonan", label: "Portal Pemohon (Publik)", shortLabel: "Portal", icon: Globe },
  { href: "/verifikasi", label: "Cek Keaslian QR", shortLabel: "Cek QR", icon: ShieldCheck },
];

export function AppShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const roleMeta = ROLE_META[user.role] || { label: user.role };

  function isActive(href: string) {
    return href === "/sk"
      ? pathname === "/sk" || (pathname.startsWith("/sk/") && pathname !== "/sk/buat")
      : pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#111315]">
      {/* Top White Floating Header Bar (Sentinel Style) */}
      <header className="no-print fixed top-0 inset-x-0 h-14 bg-white/95 backdrop-blur border-b border-[#E8EAEF] flex items-center justify-between px-4 sm:px-6 z-40">
        <div className="flex items-center gap-5 min-w-0">
          <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0">
            <img
              src="/assets/logo-sipendik-icon.png?v=3"
              alt="Logo SI-PENDIK"
              className="h-10 w-auto object-contain"
            />
            <span className="font-extrabold text-sm tracking-tight text-[#111315]">
              SI-PENDIK
            </span>
          </Link>

          {/* Horizontal Top Navigation (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.slice(0, 5).map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? "bg-[#F4F5F7] text-[#111315] border border-[#E2E5EC] shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                      : "text-[#6B7280] hover:text-[#111315] hover:bg-[#F8F9FB] border border-transparent"
                  }`}
                >
                  {item.shortLabel}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right User & Utility Actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/permohonan"
            className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#F4F5F7] px-3 py-1.5 text-xs font-semibold text-[#374151] transition"
          >
            <Globe className="h-3.5 w-3.5 text-[#6B7280]" />
            Portal Pemohon
          </Link>
          <Link
            href="/verifikasi"
            className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#F4F5F7] px-3 py-1.5 text-xs font-semibold text-[#374151] transition"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#6B7280]" />
            Cek QR
          </Link>

          <div className="hidden sm:flex items-center gap-2 rounded-full bg-[#F4F5F7] border border-[#E8EAEF] pl-1.5 pr-3 py-1">
            <div className="h-6 w-6 rounded-full bg-[#111315] text-white flex items-center justify-center text-[11px] font-bold shrink-0">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="leading-tight max-w-[140px]">
              <div className="text-[11px] font-bold text-[#111315] truncate">{user.name}</div>
              <div className="text-[10px] text-[#6B7280] truncate">{roleMeta.label}</div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            title="Keluar"
            className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] bg-white hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 text-[#6B7280] transition cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
            className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111315]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Slim Floating Left Icon Rail (Desktop — Sentinel Signature) */}
      <aside className="no-print hidden lg:flex fixed left-3.5 top-18 w-12 bg-white rounded-full border border-[#E8EAEF] shadow-[0_2px_12px_rgba(15,23,42,0.04)] flex-col items-center py-2.5 gap-1.5 z-30">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={`h-9 w-9 rounded-full flex items-center justify-center transition-all ${
                active
                  ? "bg-[#111315] text-white shadow-sm"
                  : "text-[#6B7280] hover:bg-[#F4F5F7] hover:text-[#111315]"
              }`}
            >
              <Icon className="h-4 w-4" />
            </Link>
          );
        })}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[82vw] bg-white text-[#111315] flex flex-col p-4 z-10 shadow-2xl border-r border-[#E8EAEF]">
            <div className="flex items-center justify-between pb-4 border-b border-[#E8EAEF]">
              <div className="flex items-center gap-2">
                <img src="/assets/logo-sipendik-icon.png" alt="Logo" className="h-7 w-auto" />
                <span className="font-extrabold text-sm">SI-PENDIK</span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-[#F4F5F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-full px-3.5 py-2.5 text-xs font-semibold transition ${
                      active
                        ? "bg-[#111315] text-white"
                        : "text-[#4B5563] hover:bg-[#F4F5F7] hover:text-[#111315]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 rounded-full bg-[#F4F5F7] hover:bg-rose-50 hover:text-rose-600 py-2.5 text-xs font-bold text-[#374151] transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-18 flex flex-col min-w-0 pt-14">
        <main className="flex-1 min-w-0 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Inbox,
  FilePlus2,
  FileText,
  School,
  Settings,
  ShieldCheck,
  Globe,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import type { SessionUser } from "@/lib/auth";
import { ROLE_META } from "@/lib/constants";

const NAV_ITEMS: {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  highlight?: boolean;
}[] = [
  { href: "/dashboard", label: "Dasbor Utama", icon: LayoutDashboard },
  { href: "/permohonan-masuk", label: "Permohonan Masuk", icon: Inbox },
  { href: "/sk", label: "Arsip & Kelola SK", icon: FileText },
  { href: "/sekolah", label: "Satuan Pendidikan", icon: School },
  { href: "/pengaturan", label: "Pengaturan & Template", icon: Settings },
  { href: "/permohonan", label: "Portal Pemohon (Publik)", icon: Globe },
  { href: "/verifikasi", label: "Cek Keaslian QR", icon: ShieldCheck },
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

  const roleMeta = ROLE_META[user.role] || { label: user.role, description: "" };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar Desktop */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#0F2C59] text-white shadow-xl z-30">
        {/* Brand */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
          <img
            src="/assets/logo-nunukan.png?v=2"
            alt="Logo Kab. Nunukan"
            className="h-11 w-auto object-contain drop-shadow shrink-0"
          />
          <div className="min-w-0">
            <div className="text-sm font-extrabold tracking-wide text-white truncate">
              SIPEN-NUNUKAN
            </div>
            <div className="text-[11px] text-amber-300/90 font-medium truncate">
              Dinas Pendidikan Kab. Nunukan
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/sk"
                ? pathname === "/sk" || (pathname.startsWith("/sk/") && pathname !== "/sk/buat")
                : pathname === item.href || pathname.startsWith(item.href + "/");

            if (item.highlight) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-bold transition-all my-2 ${
                    active
                      ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/25"
                      : "bg-amber-500/90 hover:bg-amber-400 text-slate-950 shadow-md"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  <ChevronRight className="h-4 w-4 opacity-70" />
                </Link>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-white/15 text-white shadow-inner font-semibold"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-amber-400" : "text-slate-400"}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User Footer */}
        <div className="p-3.5 border-t border-white/10 bg-[#0A1F40]/70">
          <div className="flex items-center gap-3 mb-2.5">
            <div className="h-9 w-9 rounded-full bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 font-bold text-sm shrink-0">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">{user.name}</div>
              <div className="text-[11px] text-amber-300/90 truncate">{roleMeta.label}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-white/10 hover:bg-rose-600/90 text-xs font-semibold text-white py-2 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar / Ganti Peran
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="no-print lg:hidden fixed top-0 inset-x-0 h-14 bg-[#0F2C59] text-white flex items-center justify-between px-4 z-40 shadow">
        <div className="flex items-center gap-2.5">
          <img src="/assets/logo-nunukan.png" alt="Logo" className="h-7 w-auto" />
          <span className="font-bold text-sm tracking-wide">SIPEN-NUNUKAN</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg hover:bg-white/10"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-64 max-w-[80vw] bg-[#0F2C59] text-white flex flex-col p-4 z-10">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <span className="font-extrabold text-sm">SIPEN-NUNUKAN</span>
              <button onClick={() => setMobileOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10"
                  >
                    <Icon className="h-4 w-4 text-amber-400" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 rounded-lg bg-white/10 py-2 text-xs font-semibold"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 pt-14 lg:pt-0">
        <main className="flex-1 min-w-0 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { RefreshCw } from "lucide-react";

const CHECK_INTERVAL_MS = 60_000;

export function AutoRefreshUpdater() {
  const pathname = usePathname();
  const initialVersionRef = useRef<string | null>(null);
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkVersion() {
      try {
        const res = await fetch("/api/version", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        const latest = String(data?.version || "");
        if (!latest || latest === "local-dev") return;

        if (!initialVersionRef.current) {
          initialVersionRef.current = latest;
          return;
        }

        if (latest !== initialVersionRef.current && active) {
          // Jangan paksa reload saat pengguna sedang mengisi formulir panjang
          const isFormPage =
            pathname?.startsWith("/permohonan") ||
            pathname?.startsWith("/sk/buat") ||
            pathname?.startsWith("/pengaturan");

          const activeTag = document.activeElement?.tagName;
          const isTyping =
            activeTag === "INPUT" ||
            activeTag === "TEXTAREA" ||
            activeTag === "SELECT";

          if (!isFormPage && !isTyping) {
            window.location.reload();
          } else {
            setUpdateAvailable(true);
          }
        }
      } catch {
        // Abaikan jika offline sementara
      }
    }

    checkVersion();
    const interval = setInterval(checkVersion, CHECK_INTERVAL_MS);

    const onFocus = () => {
      if (document.visibilityState === "visible") {
        checkVersion();
      }
    };
    document.addEventListener("visibilitychange", onFocus);

    return () => {
      active = false;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [pathname]);

  if (!updateAvailable) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-3 rounded-full border border-[#E8EAEF] bg-[#111315] px-4 py-2.5 text-xs font-medium text-white shadow-xl">
      <span>Pembaruan versi terbaru aplikasi tersedia.</span>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="inline-flex items-center gap-1.5 rounded-full bg-[#C7F464] px-3 py-1.5 text-xs font-bold text-[#1A2E05] transition hover:bg-[#b8ec4f] cursor-pointer"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        Perbarui
      </button>
    </div>
  );
}

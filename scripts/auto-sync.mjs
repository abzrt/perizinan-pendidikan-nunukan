import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const IS_ONCE = process.argv.includes("--once");
const DEBOUNCE_MS = 10_000; // Tunggu 10 detik setelah simpan terakhir agar tidak spam build Vercel

const WATCH_TARGETS = [
  "src",
  "public",
  "prisma/schema.prisma",
  "package.json",
  "next.config.ts",
];

let timer = null;
let isSyncing = false;
let pendingResync = false;

function run(cmd, options = {}) {
  return execSync(cmd, {
    cwd: ROOT,
    stdio: options.silent ? "pipe" : "inherit",
    encoding: "utf8",
  });
}

function nowLabel() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function syncNow(customMessage) {
  if (isSyncing) {
    pendingResync = true;
    return;
  }
  isSyncing = true;
  pendingResync = false;

  try {
    const status = run("git status --porcelain", { silent: true }).trim();
    if (!status) {
      if (IS_ONCE) console.log(`[auto-sync] Tidak ada perubahan baru untuk di-sync.`);
      return;
    }

    console.log(`\n[auto-sync ${nowLabel()}] Perubahan terdeteksi:\n${status}`);

    // 1. Validasi TypeScript agar kode yang error sintaks tidak mematahkan web live
    console.log(`[auto-sync] Memeriksa TypeScript (tsc --noEmit)...`);
    try {
      run("npx.cmd tsc --noEmit");
    } catch {
      console.error(
        `[auto-sync] ❌ Ada error TypeScript! Sync ditunda sampai error diperbaiki.`
      );
      return;
    }

    // 2. Jika prisma/schema.prisma berubah, otomatis sinkronkan tabel ke Neon PostgreSQL
    if (status.includes("prisma/schema.prisma")) {
      console.log(`[auto-sync] prisma/schema.prisma berubah → menjalankan prisma db push ke Neon...`);
      run("npx.cmd prisma db push");
    }

    // 3. Commit & Push ke GitHub (Vercel otomatis build & deploy ke https://sipendikdik.vercel.app)
    const msg = customMessage || `auto-sync: update ${nowLabel()}`;
    run("git add -A");
    run(`git commit -m "${msg.replace(/"/g, "'")}"`);
    run("git push origin main");

    console.log(
      `[auto-sync] ✅ Berhasil push ke GitHub! Vercel sedang build otomatis (± 1–2 menit live di https://sipendikdik.vercel.app).`
    );
  } catch (err) {
    console.error(`[auto-sync] ❌ Gagal sync:`, err?.message || err);
  } finally {
    isSyncing = false;
    if (pendingResync) {
      scheduleSync();
    }
  }
}

function scheduleSync() {
  if (timer) clearTimeout(timer);
  console.log(`[auto-sync] Perubahan terdeteksi, menunggu ${DEBOUNCE_MS / 1000} detik sebelum sync...`);
  timer = setTimeout(() => {
    timer = null;
    syncNow();
  }, DEBOUNCE_MS);
}

if (IS_ONCE) {
  const msgIdx = process.argv.indexOf("--msg");
  const customMsg = msgIdx >= 0 ? process.argv[msgIdx + 1] : undefined;
  syncNow(customMsg);
} else {
  console.log(`=========================================================`);
  console.log(`  SIPEN-NUNUKAN Auto-Sync (Local → GitHub → Vercel Live)`);
  console.log(`  Debounce: ${DEBOUNCE_MS / 1000} detik | Tekan Ctrl+C untuk berhenti`);
  console.log(`=========================================================`);

  // Jalankan sync awal jika sudah ada perubahan tertunda
  syncNow();

  for (const target of WATCH_TARGETS) {
    const fullPath = path.join(ROOT, target);
    if (!fs.existsSync(fullPath)) continue;

    const stat = fs.statSync(fullPath);
    fs.watch(
      fullPath,
      { recursive: stat.isDirectory() },
      (_eventType, filename) => {
        if (!filename) return;
        const normalized = String(filename).replace(/\\/g, "/");
        if (
          normalized.includes("node_modules") ||
          normalized.includes(".next") ||
          normalized.includes(".git")
        ) {
          return;
        }
        scheduleSync();
      }
    );
    console.log(`[auto-sync] Memantau: ${target}`);
  }
}

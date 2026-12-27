"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/cari-ustadz", label: "Ustadz" },
  { href: "/tersimpan", label: "Tersimpan" },
  { href: "/lamaran-saya", label: "Lamaran" },
  { href: "/notifikasi", label: "Notifikasi" },
  { href: "/profil", label: "Profil" },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop & Tablet Topbar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-primary)] font-editorial text-lg font-semibold text-white">
              M
            </span>
            <div className="leading-tight">
              <div className="font-editorial text-base font-semibold text-[var(--text-main)]">
                Muslim Job
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                rahmatan.id
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-[var(--brand-soft)] text-[var(--brand-primary)]"
                      : "text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-main)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/pasang"
              className="rounded-xl bg-[var(--brand-primary)] px-3.5 py-2 text-sm font-medium text-white transition hover:bg-[var(--brand-hover)]"
            >
              Pasang Lowongan
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[var(--border-hairline)] bg-white/95 py-2 backdrop-blur-md md:hidden"
      >
        {NAV_ITEMS.filter((i) => i.href !== "/cari-ustadz").map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-2 py-1 text-[11px] font-medium ${
                active
                  ? "text-[var(--brand-primary)]"
                  : "text-[var(--text-muted)]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

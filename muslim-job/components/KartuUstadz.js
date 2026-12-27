import Link from "next/link";

export default function KartuUstadz({ ustadz }) {
  const {
    id,
    nama = "Ustadz / Ustadzah",
    gelar = "Bidang Dakwah & Kajian",
    domisili = "Indonesia",
    spesialisasi = [],
    verified = false,
    tersedia = true,
  } = ustadz || {};

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-white p-5">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-editorial text-lg font-semibold text-[var(--text-main)]">
                {nama}
              </h3>
              {verified && (
                <span className="rounded-md bg-[var(--accent-gold-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-gold)]">
                  Terverifikasi
                </span>
              )}
            </div>
            <p className="text-sm text-[var(--text-muted)]">{gelar}</p>
          </div>

          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${
              tersedia
                ? "bg-[var(--status-open-bg)] text-[var(--status-open-fg)]"
                : "bg-[var(--status-review-bg)] text-[var(--status-review-fg)]"
            }`}
          >
            {tersedia ? "Terbuka" : "Jadwal Penuh"}
          </span>
        </div>

        <p className="text-xs text-[var(--text-muted)]">Domisili: {domisili}</p>

        {spesialisasi.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {spesialisasi.slice(0, 4).map((item) => (
              <span
                key={item}
                className="rounded-lg bg-[var(--bg-canvas)] px-2.5 py-1 text-xs text-[var(--text-main)]"
              >
                {item}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3.5">
        <span className="text-xs text-[var(--text-muted)]">
          Undangan kajian & pengajar
        </span>
        <Link
          href={id ? `/cari-ustadz?id=${id}` : "/cari-ustadz"}
          className="text-sm font-medium text-[var(--brand-primary)] hover:underline"
        >
          Lihat profil →
        </Link>
      </div>
    </article>
  );
}

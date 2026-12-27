import Link from "next/link";

const CATEGORIES = [
  "Guru & Dosen",
  "Pesantren & Tahfidz",
  "Dai & Ustadz",
  "Admin & Keuangan",
  "Media & Dakwah",
  "Amil & Filantropi",
];

const SAMPLE_JOBS = [
  {
    id: "1",
    title: "Guru Tahfidz & Pembina Asrama",
    institution: "Pesantren Cahaya Ummah",
    institutionType: "Pesantren",
    verified: true,
    location: "Bandung · Penuh Waktu",
    compensation: "Rp 4,2 – 5,8 jt",
    deadline: "15 Jan",
  },
  {
    id: "2",
    title: "Koordinator Program Zakat & Edukasi",
    institution: "LAZ Rahmatan Peduli",
    institutionType: "Yayasan / LAZ",
    verified: true,
    location: "Jakarta Selatan · Hybrid",
    compensation: "Dirahasiakan",
    deadline: "22 Jan",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="islamic-pattern-subtle rounded-2xl border border-[var(--border-hairline)] p-6 sm:p-10">
        <div className="max-w-2xl space-y-4">
          <p className="font-arabic text-xl text-[var(--accent-gold)]">
            بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
          </p>
          <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[var(--text-main)] sm:text-4xl">
            Karier bermakna untuk lembaga Islam yang amanah.
          </h1>
          <p className="text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
            Temukan posisi di pesantren, sekolah Islam terpadu, DKM masjid, dan
            lembaga filantropi terverifikasi—dengan informasi peran dan adab
            rekrutmen yang jelas.
          </p>

          {/* Search Bar Terpadu */}
          <form
            action="/cari-ustadz"
            className="mt-4 grid gap-2 rounded-2xl border border-[var(--border-hairline)] bg-white p-2 sm:grid-cols-[1fr_180px_auto]"
          >
            <input
              type="search"
              name="q"
              placeholder="Posisi, keahlian, atau nama lembaga..."
              className="rounded-xl px-3.5 py-2.5 text-sm outline-none placeholder:text-[var(--text-muted)]"
            />
            <input
              type="text"
              name="kota"
              placeholder="Kota / Remote"
              className="rounded-xl border-t border-[var(--border-hairline)] px-3.5 py-2.5 text-sm outline-none sm:border-l sm:border-t-0"
            />
            <button
              type="submit"
              className="rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--brand-hover)]"
            >
              Cari
            </button>
          </form>

          {/* Quick Pills */}
          <div className="flex flex-wrap gap-2 pt-1">
            {CATEGORIES.map((cat) => (
              <span
                key={cat}
                className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-main)]"
              >
                {cat}
              </span>
            ))}
          </div>
        </div>

        {/* Trust Strip */}
        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[var(--border-hairline)] pt-5 sm:grid-cols-3">
          <div>
            <div className="tabular-nums font-editorial text-xl font-semibold text-[var(--brand-primary)]">
              120+
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              Lembaga terverifikasi
            </div>
          </div>
          <div>
            <div className="tabular-nums font-editorial text-xl font-semibold text-[var(--brand-primary)]">
              45+
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              Lowongan aktif
            </div>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <div className="text-xs font-medium text-[var(--accent-gold)]">
              Moderasi & Adab Terjaga
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              Kurasi poster & identitas lembaga
            </div>
          </div>
        </div>
      </section>

      {/* Daftar Lowongan */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-xl font-semibold">
            Lowongan Terbaru
          </h2>
          <Link
            href="/lowongan-saya"
            className="text-sm font-medium text-[var(--brand-primary)] hover:underline"
          >
            Kelola lowongan →
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {SAMPLE_JOBS.map((job) => (
            <Link
              key={job.id}
              href={`/job/${job.id}`}
              className="group rounded-2xl border border-[var(--border-hairline)] bg-white p-5 transition hover:border-[var(--brand-primary)]/40"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-medium text-[var(--text-main)]">
                      {job.institution}
                    </span>
                    <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[var(--text-muted)]">
                      {job.institutionType}
                    </span>
                    {job.verified && (
                      <span className="rounded-md bg-[var(--accent-gold-soft)] px-2 py-0.5 font-medium text-[var(--accent-gold)]">
                        Terverifikasi
                      </span>
                    )}
                  </div>
                  <h3 className="font-editorial text-lg font-semibold group-hover:text-[var(--brand-primary)]">
                    {job.title}
                  </h3>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 text-xs text-[var(--text-muted)]">
                <span className="rounded-lg bg-[var(--bg-canvas)] px-2.5 py-1">
                  {job.location}
                </span>
                <span className="tabular-nums rounded-lg bg-[var(--bg-canvas)] px-2.5 py-1">
                  {job.compensation}
                </span>
                <span className="tabular-nums rounded-lg bg-[var(--bg-canvas)] px-2.5 py-1">
                  Tutup {job.deadline}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

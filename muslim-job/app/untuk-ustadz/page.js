import Link from 'next/link';

export const metadata = {
  title: 'Cari Kesempatan Mengajar | Muslim Job',
  description: 'Temukan peluang kerja sebagai ustaz, ustazah, guru Al-Qur’an, pengajar tahfidz, dan tenaga pendidik Islam bersama Muslim Job.',
  openGraph: {
    title: 'Temukan Kesempatan Mengajar | Muslim Job',
    description: 'Buat profil pencari kerja dan temukan peluang mengajar di lembaga pendidikan Islam.',
    url: '/untuk-ustadz',
  },
};

const profesi = [
  ['Ustaz & Ustazah', 'Pengajar agama, pembina, dan pendidik keislaman.'],
  ['Guru Al-Qur’an', 'Pengajar baca tulis Al-Qur’an dan tajwid.'],
  ['Guru Tahfidz', 'Pembimbing hafalan dan murajaah Al-Qur’an.'],
  ['Guru PAI', 'Pendidik agama Islam di sekolah dan madrasah.'],
  ['Pengajar Pesantren', 'Pengajar kitab, diniyah, dan mata pelajaran pesantren.'],
  ['Imam & Muadzin', 'Tenaga pelayanan ibadah di masjid dan mushala.'],
  ['Musyrif & Musyrifah', 'Pembina asrama, santri, dan kegiatan pendidikan.'],
  ['Tenaga pendidikan', 'Staf pendidikan dan pendukung lembaga Islam.'],
];

const manfaat = [
  ['01', 'Peluang dari berbagai lembaga', 'Temukan informasi kesempatan kerja dari pesantren, masjid, madrasah, sekolah Islam, rumah tahfidz, dan yayasan.'],
  ['02', 'Profil keahlian lebih terarah', 'Cantumkan pendidikan, pengalaman, kemampuan mengajar, dan lokasi yang Anda inginkan.'],
  ['03', 'Cari sesuai kebutuhan', 'Telusuri lowongan berdasarkan kategori pekerjaan dan wilayah yang tersedia.'],
  ['04', 'Terhubung langsung dengan lembaga', 'Hubungi lembaga melalui informasi kontak yang dicantumkan pada lowongan.'],
];

const langkah = [
  ['Buat akun pencari kerja', 'Daftar menggunakan email dan pilih peran ustaz/pencari kerja.'],
  ['Lengkapi profil', 'Isi data diri, pendidikan, pengalaman, keahlian, dan informasi pendukung.'],
  ['Cari kesempatan yang sesuai', 'Jelajahi lowongan dari lembaga pendidikan Islam di berbagai daerah.'],
  ['Hubungi lembaga', 'Ikuti petunjuk lamaran dan hubungi lembaga melalui kontak pada lowongan.'],
];

const faq = [
  ['Apakah pendaftaran pencari kerja gratis?', 'Ya. Pembuatan akun pencari kerja di Muslim Job gratis.'],
  ['Siapa saja yang boleh mendaftar?', 'Ustaz, ustazah, guru Al-Qur’an, pengajar tahfidz, guru PAI, pengajar pesantren, imam, muadzin, musyrif, musyrifah, dan tenaga pendidikan Islam lainnya.'],
  ['Apakah harus sudah memiliki pengalaman mengajar?', 'Tidak semua posisi mensyaratkan pengalaman yang sama. Perhatikan kualifikasi pada masing-masing lowongan dan tuliskan pengalaman atau kemampuan yang benar-benar Anda miliki.'],
  ['Apakah lowongan tersedia di seluruh Indonesia?', 'Muslim Job ditujukan untuk mempertemukan pencari kerja dan lembaga dari berbagai wilayah Indonesia. Ketersediaan lowongan bergantung pada informasi yang dipublikasikan lembaga.'],
  ['Apakah Muslim Job menjamin saya diterima bekerja?', 'Tidak. Muslim Job menyediakan sarana informasi dan penghubung. Keputusan seleksi dan penerimaan sepenuhnya berada pada lembaga yang membuka lowongan.'],
  ['Bagaimana cara melamar?', 'Buka detail lowongan yang diminati, baca persyaratannya, lalu ikuti cara menghubungi atau mengirim lamaran yang dicantumkan lembaga.'],
];

export default function UntukUstadz() {
  return (
    <main className="halaman gabung-page ustadz-page">
      <section className="gabung-hero ustadz-hero">
        <div className="gabung-kicker"><span className="gabung-dot" /> RUANG KESEMPATAN TENAGA PENDIDIK MUSLIM</div>
        <h1>Ilmu Anda berharga. <span>Temukan tempat untuk mengabdi.</span></h1>
        <p className="gabung-lead">Muslim Job membantu ustaz, ustazah, guru Al-Qur’an, pengajar tahfidz, dan tenaga pendidik Islam menemukan informasi peluang kerja dari lembaga di berbagai daerah.</p>
        <div className="gabung-cta-row">
          <Link className="gabung-btn" href="/login?daftar=ustadz">Daftar pencari kerja gratis <span aria-hidden="true">→</span></Link>
          <Link className="gabung-link" href="/cari-ustadz">Lihat peluang yang tersedia</Link>
        </div>
        <div className="gabung-trust"><span>✓</span> Pendaftaran gratis <span>·</span> <span>✓</span> Untuk tenaga pendidik Islam <span>·</span> <span>✓</span> Jangkauan Indonesia</div>
        <div className="ustadz-hero-art" aria-label="Ilustrasi kegiatan belajar Al-Qur’an">
          <div className="ustadz-art-orbit orbit-one" />
          <div className="ustadz-art-orbit orbit-two" />
          <div className="ustadz-book"><div className="ustadz-book-cover"><span>۞</span><b>القرآن</b><i>AL-QUR’AN</i></div></div>
          <div className="ustadz-art-note"><span>✦</span><div><b>Berbagi ilmu</b><small>Membuka kesempatan pengabdian</small></div></div>
          <div className="ustadz-art-label">MUSLIM JOB · INDONESIA</div>
        </div>
      </section>

      <section className="gabung-section">
        <div className="gabung-eyebrow">UNTUK SIAPA?</div>
        <h2>Ruang bagi berbagai profesi pendidikan Islam.</h2>
        <p className="gabung-section-lead">Jika Anda memiliki ilmu, keahlian, atau pengalaman di bidang pendidikan dan pelayanan keislaman, Anda dapat membuat profil dan mencari kesempatan yang sesuai.</p>
        <div className="gabung-benefit-grid ustadz-profession-grid">
          {profesi.map(([judul, isi], i) => <article className="gabung-benefit" key={judul}><span>{String(i + 1).padStart(2, '0')}</span><h3>{judul}</h3><p>{isi}</p></article>)}
        </div>
      </section>

      <section className="gabung-section">
        <div className="gabung-eyebrow">MANFAAT BERGABUNG</div>
        <h2>Lebih mudah menemukan informasi kesempatan mengajar.</h2>
        <div className="gabung-benefit-grid">
          {manfaat.map(([nomor, judul, isi]) => <article className="gabung-benefit" key={nomor}><span>{nomor}</span><h3>{judul}</h3><p>{isi}</p></article>)}
        </div>
      </section>

      <section className="gabung-process">
        <div className="gabung-eyebrow">CARA BERGABUNG</div>
        <h2>Mulai dengan empat langkah sederhana.</h2>
        <div className="gabung-steps">
          {langkah.map(([judul, isi], i) => <div className="gabung-step" key={judul}><div className="gabung-step-num">{String(i + 1).padStart(2, '0')}</div><div><h3>{judul}</h3><p>{isi}</p></div></div>)}
        </div>
      </section>

      <section className="gabung-callout ustadz-callout">
        <div className="gabung-eyebrow">BANGUN PROFIL ANDA</div>
        <h2>Jangan lewatkan kesempatan untuk mengembangkan pengabdian.</h2>
        <p>Buat akun pencari kerja, lengkapi profil dengan informasi yang benar, lalu temukan lowongan yang sesuai dengan kemampuan dan tujuan Anda.</p>
        <Link className="gabung-btn" href="/login?daftar=ustadz">Buat akun gratis <span aria-hidden="true">→</span></Link>
      </section>

      <section className="gabung-faq">
        <div className="gabung-eyebrow">PERTANYAAN UMUM</div>
        <h2>Yang sering ditanyakan.</h2>
        {faq.map(([q, a]) => <details className="gabung-faq-item" key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>

      <section className="gabung-bottom">
        <h2>Temukan kesempatan. Terus tebarkan manfaat.</h2>
        <p>Mulai perjalanan Anda bersama jaringan lembaga pendidikan Islam di Muslim Job.</p>
        <Link className="gabung-btn" href="/login?daftar=ustadz">Daftar pencari kerja gratis <span aria-hidden="true">→</span></Link>
      </section>
      <p className="ustadz-backlink"><Link href="/">← Kembali ke halaman utama Muslim Job</Link></p>
    </main>
  );
}

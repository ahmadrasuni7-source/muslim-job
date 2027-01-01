import Link from 'next/link';

export const metadata = {
  title: 'Peluang Mengajar untuk Ustaz & Tenaga Pendidik | Muslim Job',
  description: 'Temukan informasi peluang mengajar untuk ustaz, ustazah, guru Al-Qur’an, pengajar tahfidz, dan tenaga pendidik Islam di Muslim Job.',
};

const profesi = [
  ['Ustaz & Ustazah', 'Pengajar agama dan pembina keislaman.'],
  ['Guru Al-Qur’an', 'Pengajar tahsin, tajwid, dan baca tulis Al-Qur’an.'],
  ['Pengajar Tahfidz', 'Pembimbing hafalan dan murajaah.'],
  ['Guru PAI & Madrasah', 'Pendidik agama Islam di sekolah dan madrasah.'],
  ['Pengajar Pesantren', 'Pengajar diniyah, kitab, dan pelajaran pesantren.'],
  ['Imam & Muadzin', 'Pelayanan ibadah di masjid dan mushala.'],
  ['Musyrif & Musyrifah', 'Pembina santri dan pendamping asrama.'],
  ['Tenaga Pendidikan', 'Staf dan pendukung kegiatan pendidikan Islam.'],
];

const manfaat = [
  ['⌕', 'Jelajahi peluang', 'Temukan informasi lowongan dari pesantren, sekolah Islam, madrasah, masjid, rumah tahfidz, dan yayasan.'],
  ['◎', 'Tampilkan kemampuan', 'Lengkapi profil dengan pendidikan, pengalaman, keahlian, dan bidang yang diminati.'],
  ['⌖', 'Pilih wilayah', 'Cari kesempatan berdasarkan lokasi dan kebutuhan yang tercantum pada lowongan.'],
  ['↗', 'Hubungi lembaga', 'Ikuti petunjuk lamaran dan kontak yang disediakan oleh lembaga pembuka lowongan.'],
];

const langkah = [
  ['Daftar sebagai pencari kerja', 'Buat akun Muslim Job dan pilih peran ustaz/pencari kerja.'],
  ['Lengkapi profil dengan jujur', 'Isi identitas, pendidikan, pengalaman, keahlian, serta preferensi lokasi.'],
  ['Temukan lowongan yang sesuai', 'Baca deskripsi, kualifikasi, lokasi, dan kebutuhan setiap lembaga.'],
  ['Ajukan lamaran', 'Hubungi lembaga melalui cara yang tercantum pada detail lowongan.'],
];

const faq = [
  ['Apakah pendaftaran pencari kerja gratis?', 'Ya. Pembuatan akun pencari kerja di Muslim Job gratis.'],
  ['Siapa saja yang dapat mendaftar?', 'Ustaz, ustazah, guru Al-Qur’an, pengajar tahfidz, guru PAI, pengajar pesantren, imam, muadzin, musyrif, musyrifah, dan tenaga pendidikan Islam lainnya.'],
  ['Apakah harus memiliki pengalaman?', 'Persyaratan berbeda pada setiap lowongan. Baca kualifikasi yang diminta lembaga dan cantumkan pengalaman maupun kemampuan yang benar-benar Anda miliki.'],
  ['Apakah tersedia lowongan di seluruh Indonesia?', 'Muslim Job ditujukan untuk menjangkau lembaga dan pencari kerja dari berbagai wilayah Indonesia. Ketersediaan kesempatan bergantung pada lowongan yang dipublikasikan lembaga.'],
  ['Apakah Muslim Job menjamin saya diterima?', 'Tidak. Muslim Job menjadi sarana informasi dan penghubung. Seleksi serta keputusan penerimaan sepenuhnya menjadi kewenangan lembaga.'],
  ['Bagaimana cara melamar?', 'Buka lowongan yang diminati, baca persyaratannya, kemudian ikuti petunjuk lamaran atau hubungi lembaga melalui kontak yang tersedia.'],
];

export default function UntukUstadz() {
  return (
    <main className="halaman gabung-page ustadz-page">
      <section className="gabung-hero ustadz-hero">
        <div className="gabung-kicker"><span className="gabung-dot" /> PELUANG UNTUK TENAGA PENDIDIK ISLAM</div>
        <h1>Ilmu yang dibagikan, <span>membuka jalan pengabdian.</span></h1>
        <p className="gabung-lead">Temukan informasi kesempatan mengajar dan mengabdi di pesantren, madrasah, sekolah Islam, masjid, serta lembaga pendidikan Muslim lainnya.</p>
        <div className="gabung-cta-row">
          <Link className="gabung-btn" href="/login?daftar=ustadz">Daftar pencari kerja gratis <span aria-hidden="true">→</span></Link>
          <Link className="gabung-link" href="/cari-ustadz">Jelajahi lowongan</Link>
        </div>
        <div className="gabung-trust ustadz-trust"><span>✓</span> Gratis untuk mendaftar <span>·</span> <span>✓</span> Beragam profesi Islam <span>·</span> <span>✓</span> Jangkauan Indonesia</div>
        <div className="ustadz-hero-panel">
          <div className="ustadz-panel-copy">
            <span className="ustadz-panel-mark">۞</span>
            <div className="ustadz-panel-eyebrow">LANGKAH KECIL, MANFAAT BERKELANJUTAN</div>
            <h2>Temukan tempat untuk mengajar, membimbing, dan bertumbuh.</h2>
            <p>Bangun profil profesional Anda dan temukan informasi peluang yang sesuai dengan keahlian.</p>
          </div>
          <div className="ustadz-panel-tags">
            <span>Al-Qur’an</span><span>Tahfidz</span><span>Pendidikan Islam</span><span>Pembinaan</span>
          </div>
          <div className="ustadz-panel-seal">MUSLIM JOB <b>✦</b> INDONESIA</div>
        </div>
      </section>

      <section className="gabung-section ustadz-section">
        <div className="gabung-eyebrow">BIDANG YANG DAPAT BERGABUNG</div>
        <h2>Satu ruang untuk berbagai peran kebaikan.</h2>
        <p className="gabung-section-lead">Muslim Job terbuka bagi tenaga pendidik dan pelayan pendidikan Islam dengan latar belakang serta keahlian yang beragam.</p>
        <div className="gabung-benefit-grid ustadz-profession-grid">
          {profesi.map(([judul, isi], i) => <article className="gabung-benefit ustadz-profession" key={judul}><span>{String(i + 1).padStart(2, '0')}</span><h3>{judul}</h3><p>{isi}</p></article>)}
        </div>
      </section>

      <section className="gabung-section ustadz-section">
        <div className="gabung-eyebrow">APA MANFAATNYA?</div>
        <h2>Perjalanan mencari kesempatan jadi lebih terarah.</h2>
        <p className="gabung-section-lead">Gunakan Muslim Job untuk menemukan informasi, mengenalkan kemampuan, dan terhubung dengan lembaga yang membuka kesempatan.</p>
        <div className="gabung-benefit-grid ustadz-benefit-grid">
          {manfaat.map(([simbol, judul, isi]) => <article className="gabung-benefit ustadz-benefit" key={judul}><span className="ustadz-benefit-icon">{simbol}</span><h3>{judul}</h3><p>{isi}</p></article>)}
        </div>
      </section>

      <section className="gabung-process ustadz-section">
        <div className="gabung-eyebrow">MULAI DARI SINI</div>
        <h2>Empat langkah untuk memulai.</h2>
        <div className="gabung-steps">
          {langkah.map(([judul, isi], i) => <div className="gabung-step" key={judul}><div className="gabung-step-num">{String(i + 1).padStart(2, '0')}</div><div><h3>{judul}</h3><p>{isi}</p></div></div>)}
        </div>
      </section>

      <section className="ustadz-preparation">
        <div className="ustadz-prep-icon">✧</div>
        <div><div className="gabung-eyebrow">SIAPKAN PROFIL ANDA</div><h2>Profil yang jelas membantu lembaga mengenal Anda.</h2><p>Siapkan informasi pendidikan, pengalaman mengajar, bidang keahlian, sertifikat atau dokumen pendukung bila ada, serta lokasi yang Anda minati.</p></div>
      </section>

      <section className="gabung-callout ustadz-callout">
        <div className="gabung-eyebrow">MULAI PERJALANAN ANDA</div>
        <h2>Semoga ilmu Anda menemukan tempat untuk terus bermanfaat.</h2>
        <p>Buat akun gratis, lengkapi profil, lalu telusuri kesempatan yang sesuai dengan kemampuan dan tujuan pengabdian Anda.</p>
        <Link className="gabung-btn" href="/login?daftar=ustadz">Buat akun pencari kerja <span aria-hidden="true">→</span></Link>
        <small>Gratis mendaftar · Tidak menjamin penerimaan kerja</small>
      </section>

      <section className="gabung-faq ustadz-section">
        <div className="gabung-eyebrow">PERTANYAAN UMUM</div>
        <h2>Hal yang perlu Anda ketahui.</h2>
        {faq.map(([q, a]) => <details className="gabung-faq-item" key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>

      <section className="gabung-bottom ustadz-bottom">
        <div className="ustadz-bottom-ornament">۞</div>
        <h2>Berbagi ilmu. Menebar manfaat.</h2>
        <p>Temukan kesempatan pengabdian bersama Muslim Job.</p>
        <Link className="gabung-btn" href="/login?daftar=ustadz">Daftar gratis sekarang <span aria-hidden="true">→</span></Link>
      </section>
      <p className="ustadz-backlink"><Link href="/">← Kembali ke halaman utama Muslim Job</Link></p>
    </main>
  );
}

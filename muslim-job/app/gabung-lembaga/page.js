import Link from 'next/link';

export const metadata = {
  title: 'Bergabung sebagai Mitra Lembaga',
  description: 'Daftarkan masjid, pesantren, sekolah, yayasan, dan perusahaan Muslim di Muslim Job. Pendaftaran lembaga dan publikasi lowongan gratis.',
  openGraph: {
    title: 'Ajak Lembaga Anda Bergabung | Muslim Job',
    description: 'Publikasikan kebutuhan tenaga kerja lembaga Muslim secara gratis dan jangkau calon tenaga kerja dari berbagai daerah.',
    url: '/gabung-lembaga',
  },
};

const manfaat = [
  { nomor: '01', judul: 'Publikasi lowongan gratis', isi: 'Bagikan kebutuhan tenaga kerja lembaga tanpa biaya pendaftaran maupun biaya publikasi.' },
  { nomor: '02', judul: 'Jangkauan lebih luas', isi: 'Informasi lowongan dapat ditemukan pencari kerja Muslim dari berbagai daerah di Indonesia.' },
  { nomor: '03', judul: 'Kelola lowongan sendiri', isi: 'Perbarui informasi dan pantau status lowongan melalui akun lembaga.' },
  { nomor: '04', judul: 'Pelamar menghubungi langsung', isi: 'Pelamar diarahkan ke WhatsApp atau email resmi yang dicantumkan oleh lembaga.' },
];

const langkah = [
  ['Buat akun lembaga', 'Daftarkan akun menggunakan email dan nama lembaga.'],
  ['Lengkapi informasi lembaga', 'Isi profil dan informasi kontak yang dapat diverifikasi.'],
  ['Tunggu verifikasi admin', 'Tim Muslim Job memeriksa informasi lembaga sebelum akun digunakan untuk publikasi.'],
  ['Pasang lowongan', 'Tambahkan posisi, kualifikasi, lokasi, dan kontak penerimaan pelamar.'],
  ['Lowongan ditinjau dan tayang', 'Setiap lowongan diperiksa admin terlebih dahulu sebelum ditampilkan kepada pencari kerja.'],
];

const faq = [
  ['Apakah pendaftaran lembaga berbayar?', 'Tidak. Pendaftaran lembaga dan publikasi lowongan saat ini gratis.'],
  ['Apakah semua lembaga boleh mendaftar?', 'Kami menerima masjid, pesantren, sekolah Islam, yayasan, organisasi, dan perusahaan yang sesuai dengan tujuan Muslim Job.'],
  ['Mengapa lembaga perlu diverifikasi?', 'Verifikasi membantu menjaga kejelasan identitas lembaga dan mengurangi informasi lowongan yang tidak dapat dipertanggungjawabkan.'],
  ['Apakah lowongan langsung tayang setelah dikirim?', 'Belum. Setiap lowongan akan ditinjau admin terlebih dahulu. Setelah disetujui, lowongan akan ditampilkan di Muslim Job.'],
  ['Bagaimana pelamar menghubungi lembaga?', 'Pelamar akan diarahkan ke WhatsApp atau email yang dicantumkan pada lowongan. Proses seleksi selanjutnya dilakukan langsung oleh lembaga.'],
  ['Apakah satu akun bisa mengelola beberapa cabang?', 'Jika lembaga memiliki beberapa cabang, sampaikan daftar cabangnya saat pendaftaran atau kepada admin. Pengelolaan cabang akan disesuaikan dengan fitur akun yang tersedia.'],
];

export default function GabungLembaga() {
  return <div className="halaman gabung-page">
    <section className="gabung-hero">
      <div className="gabung-kicker"><span className="gabung-dot" /> MITRA LEMBAGA MUSLIM JOB</div>
      <h1>Bantu lembaga Anda menemukan <span>orang-orang terbaik.</span></h1>
      <p className="gabung-lead">Bergabunglah bersama jaringan lembaga Muslim di Indonesia. Publikasikan kebutuhan tenaga kerja dan jangkau calon yang tepat melalui satu platform.</p>
      <div className="gabung-cta-row">
        <Link className="gabung-btn" href="/login?daftar=lembaga">Daftar sebagai Mitra <span aria-hidden="true">→</span></Link>
        <Link className="gabung-link" href="/login">Sudah punya akun? Masuk</Link>
      </div>
      <div className="gabung-trust"><span>✓</span> Gratis mendaftar <span>·</span> <span>✓</span> Gratis publikasi lowongan <span>·</span> <span>✓</span> Ditinjau admin</div>
      <div className="gabung-hero-art" aria-label="Ilustrasi masjid sebagai simbol jaringan lembaga Muslim">
        <div className="gabung-art-glow" />
        <span className="gabung-art-star gabung-star-one">✦</span>
        <span className="gabung-art-star gabung-star-two">✧</span>
        <span className="gabung-art-star gabung-star-three">✦</span>
        <div className="gabung-mosque-scene" aria-hidden="true">
          <div className="gabung-minaret gabung-minaret-left"><i /></div>
          <div className="gabung-minaret gabung-minaret-right"><i /></div>
          <div className="gabung-mosque-building">
            <div className="gabung-mosque-dome"><span>☾</span></div>
            <div className="gabung-mosque-roof" />
            <div className="gabung-mosque-body"><i /><i /><i /><div className="gabung-mosque-door" /></div>
          </div>
        </div>
        <div className="gabung-art-caption"><strong>Muslim Job</strong><span>Menghubungkan lembaga dan talenta Muslim</span></div>
        <div className="gabung-art-tags"><span>Masjid & pesantren</span><span>Sekolah & yayasan</span><span>Perusahaan Muslim</span></div>
      </div>
    </section>

    <section className="gabung-section">
      <div className="gabung-eyebrow">KENAPA BERGABUNG?</div>
      <h2>Lebih mudah menyampaikan kebutuhan tenaga kerja.</h2>
      <p className="gabung-section-lead">Muslim Job membantu mempertemukan lembaga yang membutuhkan tenaga dengan orang-orang yang sedang mencari kesempatan kerja.</p>
      <div className="gabung-benefit-grid">{manfaat.map(item => <article className="gabung-benefit" key={item.nomor}><span>{item.nomor}</span><h3>{item.judul}</h3><p>{item.isi}</p></article>)}</div>
    </section>

    <section className="gabung-process">
      <div className="gabung-eyebrow">PROSES BERGABUNG</div>
      <h2>Mulai dalam beberapa langkah.</h2>
      <div className="gabung-steps">{langkah.map((item, i) => <div className="gabung-step" key={item[0]}><div className="gabung-step-num">{String(i + 1).padStart(2, '0')}</div><div><h3>{item[0]}</h3><p>{item[1]}</p></div></div>)}</div>
    </section>

    <section className="gabung-callout">
      <div className="gabung-eyebrow">TERBUKA UNTUK LEMBAGA MUSLIM</div>
      <h2>Masjid, pesantren, sekolah, yayasan, organisasi, hingga perusahaan.</h2>
      <p>Jika lembaga Anda membutuhkan imam, pengajar, pengasuh, staf administrasi, maupun tenaga profesional lainnya, Muslim Job siap menjadi salah satu sarana publikasinya.</p>
      <Link className="gabung-btn" href="/login?daftar=lembaga">Mulai pendaftaran <span aria-hidden="true">→</span></Link>
    </section>

    <section className="gabung-faq">
      <div className="gabung-eyebrow">PERTANYAAN UMUM</div>
      <h2>Yang sering ditanyakan.</h2>
      {faq.map(([q, a]) => <details className="gabung-faq-item" key={q}><summary>{q}</summary><p>{a}</p></details>)}
    </section>

    <section className="gabung-bottom"><h2>Mari buka lebih banyak kesempatan.</h2><p>Daftarkan lembaga Anda dan mulai bagikan informasi kebutuhan tenaga kerja.</p><Link className="gabung-btn" href="/login?daftar=lembaga">Daftar gratis sekarang <span aria-hidden="true">→</span></Link></section>
  </div>;
}

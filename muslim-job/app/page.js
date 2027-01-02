import Link from 'next/link';
const SITE = 'https://muslimjob.rahmatan.id';

export const metadata = {
  title: 'Muslim Job | Menghubungkan Potensi, Membuka Kesempatan',
  description: 'Platform yang mempertemukan lembaga Muslim dengan pencari kerja. Temukan peluang kerja atau publikasikan lowongan secara gratis di Muslim Job.',
  alternates: { canonical: SITE },
  openGraph: {
    title: 'Muslim Job — Menghubungkan Potensi, Membuka Kesempatan',
    description: 'Satu platform untuk lembaga Muslim dan pencari kerja di Indonesia.',
    url: SITE,
  },
};

const mitra = [
  ['Masjid & mushala', 'Imam, muadzin, marbot, dan pengelola masjid.'],
  ['Pesantren & rumah tahfidz', 'Pengajar, musyrif, pengasuh, dan tenaga pendukung.'],
  ['Sekolah & yayasan', 'Guru, tenaga pendidikan, administrasi, dan profesional.'],
  ['Perusahaan Muslim', 'Berbagai posisi kerja sesuai kebutuhan perusahaan.'],
];

const pencari = [
  ['Ustaz & ustazah', 'Peluang mengajar, membimbing, dan berdakwah.'],
  ['Guru & tenaga pendidikan', 'Kesempatan di sekolah Islam dan lembaga pendidikan.'],
  ['Profesional Muslim', 'Informasi pekerjaan dari perusahaan dan organisasi Muslim.'],
];

export default function LandingPage() {
  return (
    <div className="landing-page">
      <section className="landing-hero">
        <div className="landing-hero-pattern" aria-hidden="true">۞</div>
        <div className="landing-eyebrow"><span /> PLATFORM KARIER MUSLIM INDONESIA</div>
        <h1>Menghubungkan <span>Potensi,</span><br />Membuka <span>Kesempatan.</span></h1>
        <p className="landing-lead">Satu ruang untuk mempertemukan lembaga yang membutuhkan tenaga kerja dengan Muslim yang siap berkarya, mengajar, dan memberi manfaat.</p>
        <div className="landing-hero-actions">
          <Link className="landing-btn landing-btn-light" href="/gabung-lembaga">Saya mewakili lembaga <span>→</span></Link>
          <Link className="landing-btn landing-btn-outline" href="/untuk-ustadz">Saya mencari pekerjaan <span>→</span></Link>
        </div>
        <div className="landing-trust"><span>✓</span> Gratis mendaftar <i>·</i> <span>✓</span> Publikasi lowongan gratis <i>·</i> <span>✓</span> Untuk seluruh Indonesia</div>
        <div className="landing-ornament" aria-hidden="true"><span>✦</span><b>مُسْلِم جَوْب</b><span>✧</span></div>
      </section>

      <section className="landing-audience">
        <div className="landing-section-kicker">DUA KEBUTUHAN, SATU PLATFORM</div>
        <h2>Muslim Job hadir untuk siapa?</h2>
        <p className="landing-section-lead">Pilih jalur yang sesuai dengan kebutuhan Anda. Kami siapkan informasi dan langkah berikutnya.</p>
        <div className="landing-audience-grid">
          <article className="landing-audience-card landing-card-institution">
            <div className="landing-card-icon" aria-hidden="true">⌂</div>
            <div className="landing-card-kicker">UNTUK LEMBAGA & PERUSAHAAN</div>
            <h3>Temukan orang-orang terbaik untuk tim Anda.</h3>
            <p>Publikasikan kebutuhan tenaga kerja, jangkau calon yang lebih luas, dan kelola informasi lowongan melalui akun lembaga.</p>
            <ul>{mitra.map(([a,b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ul>
            <Link className="landing-card-link" href="/gabung-lembaga">Kenali manfaat dan gabung sebagai mitra <span>→</span></Link>
            <small>Gratis mendaftar · Lowongan ditinjau admin</small>
          </article>
          <article className="landing-audience-card landing-card-seeker">
            <div className="landing-card-icon" aria-hidden="true">✧</div>
            <div className="landing-card-kicker">UNTUK PENCARI KERJA</div>
            <h3>Temukan kesempatan untuk bertumbuh dan bermanfaat.</h3>
            <p>Jelajahi informasi pekerjaan, kenali kebutuhan lembaga, dan hubungi pembuka lowongan melalui kontak yang tersedia.</p>
            <ul>{pencari.map(([a,b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ul>
            <Link className="landing-card-link" href="/untuk-ustadz">Lihat peluang untuk ustaz dan pencari kerja <span>→</span></Link>
            <small>Gratis membuat akun · Peluang dari berbagai wilayah</small>
          </article>
        </div>
      </section>

      <section className="landing-how">
        <div className="landing-section-kicker">BAGAIMANA CARA KERJANYA?</div>
        <h2>Langkah sederhana untuk saling menemukan.</h2>
        <div className="landing-how-grid">
          <article><span>01</span><h3>Lembaga bergabung</h3><p>Lembaga membuat akun dan melengkapi informasi untuk diverifikasi.</p></article>
          <article><span>02</span><h3>Lowongan dipublikasikan</h3><p>Lowongan ditinjau admin sebelum ditampilkan kepada pencari kerja.</p></article>
          <article><span>03</span><h3>Pencari menemukan peluang</h3><p>Pengguna menjelajahi lowongan sesuai bidang dan kebutuhannya.</p></article>
          <article><span>04</span><h3>Terhubung langsung</h3><p>Pencari kerja menghubungi lembaga melalui WhatsApp atau email yang tersedia.</p></article>
        </div>
      </section>

      <section className="landing-final-cta">
        <div className="landing-final-mark" aria-hidden="true">۞</div>
        <div className="landing-section-kicker">MULAI DARI SINI</div>
        <h2>Satu langkah kecil bisa membuka kesempatan baru.</h2>
        <p>Bergabunglah dan jadikan Muslim Job sebagai salah satu jalan mempertemukan kebutuhan, kemampuan, dan kebaikan.</p>
        <div className="landing-final-actions">
          <Link className="landing-btn landing-btn-light" href="/gabung-lembaga">Daftarkan lembaga <span>→</span></Link>
          <Link className="landing-btn landing-btn-outline" href="/untuk-ustadz">Cari kesempatan <span>→</span></Link>
        </div>
        <Link className="landing-browse-link" href="/lowongan">Atau langsung lihat daftar lowongan yang tersedia</Link>
      </section>
    </div>
  );
}

import { createClient } from '@supabase/supabase-js';
export const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
export const KATEGORI = ['Imam dan ibadah','Pengurus masjid','Pendidikan Islam','Pesantren','Dakwah','Syariah dan sosial','Administrasi dan operasional','Digital dan kreatif'];
export const DAERAH = ['Aceh','Sumatera Utara','Sumatera Barat','Riau','Kepulauan Riau','Jambi','Sumatera Selatan','Bangka Belitung','Bengkulu','Lampung','DKI Jakarta','Banten','Jawa Barat','Jawa Tengah','DI Yogyakarta','Jawa Timur','Bali','NTB','NTT','Kalimantan Barat','Kalimantan Tengah','Kalimantan Selatan','Kalimantan Timur','Kalimantan Utara','Sulawesi Utara','Gorontalo','Sulawesi Tengah','Sulawesi Barat','Sulawesi Selatan','Sulawesi Tenggara','Maluku','Maluku Utara','Papua','Papua Barat'];
export const JENIS_KERJA = ['Penuh waktu','Paruh waktu','Kontrak','Sementara','Freelance','Relawan'];
export const STATUS = ['Applied','Reviewed','Shortlisted','Interview','Accepted','Rejected','Hired'];
export const STATUS_LABEL = { Applied: 'Terkirim', Reviewed: 'Ditinjau', Shortlisted: 'Masuk daftar pilihan', Interview: 'Diundang wawancara', Accepted: 'Diterima', Rejected: 'Tidak dilanjutkan', Hired: 'Mulai bekerja' };
export const KONTAK_ADMIN = 'ISI-KONTAK-ADMIN-DI-SINI';
export const paramLowongan = f => ({ p_judul: f.judul, p_kategori: f.kategori, p_daerah: f.daerah, p_kota: f.kota, p_jenis_kerja: f.jenis_kerja,
  p_jumlah: Number(f.jumlah) || 1, p_gaji: f.gaji, p_tanggung_jawab: f.tanggung_jawab, p_syarat: f.syarat, p_fasilitas: f.fasilitas,
  p_jarak_jauh: !!f.jarak_jauh, p_gaji_min: f.gaji_min === '' || f.gaji_min == null ? null : Number(f.gaji_min), p_gaji_max: f.gaji_max === '' || f.gaji_max == null ? null : Number(f.gaji_max), p_fasilitas_tag: f.fasilitas_tag || [], p_poster: f.poster_path || null, p_link_daftar: f.link_daftar || null, p_batas: f.batas_daftar || null, p_wa: f.wa });
export const KEMAMPUAN = ['Imam', 'Khatib', 'Bilal', 'Mengajar TPA', 'Mengajar tahfiz', 'Mengisi kajian', 'Mengurus masjid'];
export const JENJANG = ['SMA/sederajat', "Pesantren/Ma'had", 'D3', 'S1', 'S2', 'S3'];
export const TAHSIN = ['Belum pernah', 'Dasar', 'Menengah', 'Mahir / bersanad'];
export const BAHASA_ARAB = ['Tidak bisa', 'Dasar', 'Menengah', 'Mahir'];
export const JENIS_LEMBAGA = ['Masjid', 'Yayasan', 'Pesantren', 'Sekolah Islam', 'TPA / rumah tahfiz', 'Lembaga zakat / wakaf', 'Lembaga dakwah', 'Organisasi sosial', 'Lainnya'];
export const KETERSEDIAAN = ['Segera', 'Dalam 1 bulan', 'Dalam 3 bulan', 'Fleksibel'];
export const aman = u => (/^https?:\/\//i.test(u || '') ? u : null);
export const FASILITAS = ['Tempat tinggal', 'Makan', 'Transport', 'Tunjangan/THR', 'BPJS', 'Libur berkala'];
export const GAJI_OPSI = [['1000000', 'Gaji min. Rp1 jt'], ['2000000', 'Gaji min. Rp2 jt'], ['3000000', 'Gaji min. Rp3 jt'], ['4000000', 'Gaji min. Rp4 jt'], ['5000000', 'Gaji min. Rp5 jt']];
export const SOSMED = [
  { k: 'instagram', n: 'Instagram', u: h => `https://instagram.com/${h}` },
  { k: 'facebook', n: 'Facebook', u: h => `https://facebook.com/${h}` },
  { k: 'tiktok', n: 'TikTok', u: h => `https://tiktok.com/@${h}` },
  { k: 'youtube', n: 'YouTube', u: h => `https://youtube.com/@${h}` },
];
const bersih = v => String(v || '').trim().replace(/^https?:\/\/(www\.)?[^/]+\/@?/i, '').replace(/^@/, '').split(/[/?#]/)[0];
export const linkSosmed = (k, v) => {
  const h = bersih(v);
  const s = SOSMED.find(x => x.k === k);
  return s && /^[A-Za-z0-9._-]{1,60}$/.test(h) ? s.u(h) : null;
};
export const urlPoster = p => (p ? supabase.storage.from('poster').getPublicUrl(p).data.publicUrl : null);
export const linkLamar = v => (/^https?:\/\/\S+$/i.test(v || '') ? v : (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v || '') ? `mailto:${v}` : null));
export const WILAYAH_ID = { 'Aceh': 11, 'Sumatera Utara': 12, 'Sumatera Barat': 13, 'Riau': 14, 'Jambi': 15, 'Sumatera Selatan': 16, 'Bengkulu': 17, 'Lampung': 18,
  'Bangka Belitung': 19, 'Kepulauan Riau': 21, 'DKI Jakarta': 31, 'Jawa Barat': 32, 'Jawa Tengah': 33, 'DI Yogyakarta': 34, 'Jawa Timur': 35, 'Banten': 36,
  'Bali': 51, 'NTB': 52, 'NTT': 53, 'Kalimantan Barat': 61, 'Kalimantan Tengah': 62, 'Kalimantan Selatan': 63, 'Kalimantan Timur': 64, 'Kalimantan Utara': 65,
  'Sulawesi Utara': 71, 'Sulawesi Tengah': 72, 'Sulawesi Selatan': 73, 'Sulawesi Tenggara': 74, 'Gorontalo': 75, 'Sulawesi Barat': 76,
  'Maluku': 81, 'Maluku Utara': 82, 'Papua Barat': 91, 'Papua': 94 };
const judulKata = s => s.toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase());
export async function ambilWilayah(jenis, id) {
  const r = await fetch(`https://emsifa.github.io/api-wilayah-indonesia/api/${jenis}/${id}.json`);
  if (!r.ok) throw new Error('gagal');
  return (await r.json()).map(x => ({ id: x.id, nama: judulKata(x.name) }));
}
export const hitungUmur = t => {
  if (!t) return null;
  const d = new Date(t); const n = new Date();
  let u = n.getFullYear() - d.getFullYear();
  if (n < new Date(n.getFullYear(), d.getMonth(), d.getDate())) u--;
  return u >= 0 ? u : null;
};
export const tglRelatif = t => {
  const h = Math.floor((Date.now() - new Date(t)) / 86400000);
  return h <= 0 ? 'Hari ini' : h === 1 ? 'Kemarin' : h < 30 ? `${h} hari lalu` : new Date(t).toLocaleDateString('id-ID');
};
export const FILTER_TGL = [['1', '24 jam terakhir'], ['7', '7 hari terakhir'], ['30', '30 hari terakhir']];
export const nomorWa = n => String(n || '').replace(/\D/g, '').replace(/^0/, '62');
export const tautanWa = (nomor, pesan) => `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;
export const pesanLamar = ({ nama, umur, domisili, judul, lembaga, link }) =>
  `Assalamu'alaikum warahmatullahi wabarakatuh.\n\nMohon izin, perkenalkan saya ${nama}${umur ? `, ${umur} tahun` : ''}${domisili ? `, domisili ${domisili}` : ''}. Saya melihat lowongan "${judul}" di ${lembaga} melalui Muslim Job dan berminat untuk melamar.\n\nApakah lowongan tersebut masih tersedia? Profil lengkap saya dapat dilihat di:\n${link}\n\nAtas perhatian dan waktunya, saya ucapkan jazakumullahu khairan.`;
export const pesanHubungi = ({ nama, lembaga, judul }) =>
  `Assalamu'alaikum warahmatullahi wabarakatuh.\n\nUstadz/Ustadzah ${nama}, kami dari ${lembaga}. Kami melihat profil Anda di Muslim Job dan tertarik untuk berdiskusi${judul ? ` terkait lowongan "${judul}"` : ' mengenai kebutuhan tenaga di lembaga kami'}. Apakah Anda berkenan?\n\nJazakumullahu khairan.`;
export async function urlBerkas(bucket, paths) {
  const ada = [...new Set((paths || []).filter(Boolean))];
  if (!ada.length) return {};
  const { data } = await supabase.storage.from(bucket).createSignedUrls(ada, 3600);
  const m = {};
  (data || []).forEach(d => { if (d.signedUrl) m[d.path] = d.signedUrl; });
  return m;
}
export async function kecilkanGambar(file, lebarList, maxBytes) {
  const bmp = await createImageBitmap(file);
  for (const maxW of lebarList) {
    const skala = Math.min(1, maxW / bmp.width);
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * skala); c.height = Math.round(bmp.height * skala);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    for (const q of [0.85, 0.7, 0.55, 0.4]) {
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', q));
      if (blob && blob.size <= maxBytes) return blob;
    }
  }
  return null;
}
export const rupiah = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');
export const NOMINAL_INFAQ = [10000, 25000, 50000, 100000];
export const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://muslimjob.rahmatan.id';
export function kelengkapan(p, role) {
  const ada = v => (Array.isArray(v) ? v.length > 0 : !!String(v ?? '').trim());
  const sos = Object.values(p.sosmed || {}).some(ada);
  const butir = role === 'yayasan' ? [
    ['Nama lembaga', ada(p.nama)], ['Nomor WhatsApp', ada(p.wa)], ['Provinsi', ada(p.domisili)], ['Kabupaten/kota', ada(p.kabupaten)],
    ['Alamat lengkap', ada(p.alamat)], ['Tautan Google Maps', ada(p.maps_url)], ['Jenis lembaga', ada(p.jenis_lembaga)],
    ['Logo atau foto', ada(p.foto_path)], ['Tentang lembaga', ada(p.bio)], ['Kontak resmi atau media sosial', ada(p.kontak_resmi) || ada(p.website) || sos],
  ] : [
    ['Nama', ada(p.nama)], ['Nomor WhatsApp', ada(p.wa)], ['Domisili', ada(p.domisili)], ['Tanggal lahir', ada(p.tgl_lahir)], ['Foto', ada(p.foto_path)],
    ['Pendidikan', ada(p.jenjang) || ada(p.pendidikan)], ['Keahlian Islami', ada(p.kemampuan) || ada(p.keahlian)], ['Pengalaman', ada(p.pengalaman)],
    ['CV', ada(p.cv_path) || ada(p.cv_url)], ['Tentang saya', ada(p.bio)],
  ];
  const kurang = butir.filter(([, ok]) => !ok).map(([n]) => n);
  return { persen: Math.round(((butir.length - kurang.length) / butir.length) * 100), kurang };
}

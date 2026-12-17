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

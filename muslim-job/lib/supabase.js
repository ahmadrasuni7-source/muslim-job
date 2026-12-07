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
  p_jarak_jauh: !!f.jarak_jauh, p_batas: f.batas_daftar || null, p_wa: f.wa });
export const KEMAMPUAN = ['Imam', 'Khatib', 'Bilal', 'Mengajar TPA', 'Mengajar tahfiz', 'Mengisi kajian', 'Mengurus masjid'];
export const JENJANG = ['SMA/sederajat', "Pesantren/Ma'had", 'D3', 'S1', 'S2', 'S3'];
export const TAHSIN = ['Belum pernah', 'Dasar', 'Menengah', 'Mahir / bersanad'];
export const BAHASA_ARAB = ['Tidak bisa', 'Dasar', 'Menengah', 'Mahir'];
export const JENIS_LEMBAGA = ['Masjid', 'Yayasan', 'Pesantren', 'Sekolah Islam', 'TPA / rumah tahfiz', 'Lembaga zakat / wakaf', 'Lembaga dakwah', 'Organisasi sosial', 'Lainnya'];
export const KETERSEDIAAN = ['Segera', 'Dalam 1 bulan', 'Dalam 3 bulan', 'Fleksibel'];
export const aman = u => (/^https?:\/\//i.test(u || '') ? u : null);

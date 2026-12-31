import { KONTAK_ADMIN } from '../../lib/supabase';
export const metadata = { title: 'Kebijakan Privasi' };
export default function Privasi() {
  return (<>
    <h2>Kebijakan Privasi</h2>
    <p><b>Data yang kami simpan:</b> email, nama, nomor WhatsApp, domisili, pendidikan, pesantren, lembaga atau yayasan, keahlian, hafalan, pengalaman, status pernikahan (opsional), dan data lowongan atau lamaran yang Anda buat.</p>
    <p><b>Tujuan penggunaan:</b> menjalankan layanan, yaitu menampilkan lowongan, mengirim lamaran, dan memungkinkan lembaga menghubungi pelamar. Kami juga dapat mengirim notifikasi penting ke email Anda (misalnya lamaran baru dan perubahan status), yang dapat dimatikan di halaman Profil.</p>
    <p><b>Siapa yang melihat data Anda:</b></p>
    <ul style={{ lineHeight: 1.7 }}>
      <li>Pelamar: profil Anda dilihat lembaga yang Anda lamar. Jika opsi tampil profil aktif, akun lembaga juga dapat menemukan profil Anda di pencarian ustadz, termasuk melihat foto dan CV Anda walaupun Anda belum melamar. Nomor WA hanya dibuka oleh lembaga saat mereka memintanya.</li>
      <li>Lembaga: nomor WA lowongan dapat dilihat pelamar yang login.</li>
      <li>Admin Muslim Job dapat melihat data akun untuk moderasi dan keamanan.</li>
    </ul>
    <p><b>Pilihan Anda:</b> Anda dapat mengubah profil kapan saja, mematikan tampil profil, mengunduh salinan data, dan menghapus akun sendiri di halaman Profil. Penghapusan akun menghapus profil, foto, CV, lamaran, dan lowongan Anda; catatan infaq disimpan tanpa identitas. Bantuan lain: hubungi kontak di bawah.</p>
    <p><b>Statistik dan kesalahan:</b> kami dapat memakai statistik pengunjung tanpa cookie dan mencatat pesan kesalahan teknis untuk memperbaiki aplikasi. Data ini tidak dipakai untuk iklan.</p>
    <p><b>Keamanan:</b> kata sandi dikelola penyedia autentikasi dan tidak kami lihat. Kami membatasi akses data sesuai peran.</p>
    <p className="mu">Kontak: {KONTAK_ADMIN}</p>
  </>);
}

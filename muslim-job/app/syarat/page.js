import { KONTAK_ADMIN } from '../../lib/supabase';
export const metadata = { title: 'Syarat Penggunaan - Muslim Job' };
export default function Syarat() {
  return (<>
    <h2>Syarat Penggunaan</h2>
    <p>Dengan memakai Muslim Job, Anda menyetujui hal-hal berikut.</p>
    <ol style={{ lineHeight: 1.7 }}>
      <li>Data yang Anda isi harus benar. Akun dengan data palsu dapat ditangguhkan.</li>
      <li>Lembaga wajib memasang lowongan yang nyata, dengan informasi gaji, syarat, dan kontak yang jujur.</li>
      <li>Dilarang meminta uang dari pelamar dalam bentuk apa pun dengan alasan proses lamaran atau penempatan.</li>
      <li>Dilarang memasang konten yang menipu, melanggar hukum, atau mendiskriminasi tanpa dasar yang relevan dengan pekerjaan.</li>
      <li>Muslim Job hanya mempertemukan pelamar dan lembaga. Kami tidak menjadi pihak dalam perjanjian kerja dan tidak menjamin hasil seleksi.</li>
      <li>Lencana Terverifikasi menunjukkan lembaga telah diperiksa admin berdasarkan data yang diberikan, bukan jaminan mutlak.</li>
      <li>Kami dapat menutup lowongan atau menangguhkan akun yang melanggar ketentuan ini.</li>
    </ol>
    <p className="mu">Pertanyaan dan laporan: {KONTAK_ADMIN}</p>
  </>);
}

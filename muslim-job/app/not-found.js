import Link from 'next/link';
import Logo from '../components/Logo';
export const metadata = { title: 'Halaman tidak ditemukan' };
export default function NotFound() {
  return (
    <div className="card masuk" style={{ textAlign: 'center', padding: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'center' }}><Logo ukuran={64} /></div>
      <h2 style={{ marginBottom: 6 }}>Halaman tidak ditemukan</h2>
      <p className="mu">Tautan mungkin salah, atau lowongannya sudah ditutup.</p>
      <Link href="/"><button>Kembali ke beranda</button></Link>
    </div>);
}

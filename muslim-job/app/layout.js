import './globals.css';
import Link from 'next/link';
import Nav from '../components/Nav';
export const metadata = { title: 'Muslim Job', description: 'Lowongan imam, marbot, dan pengajar untuk masjid dan yayasan', openGraph: { title: 'Muslim Job', description: 'Lowongan imam, marbot, dan pengajar untuk masjid dan yayasan', type: 'website', locale: 'id_ID' } };
export default function RootLayout({ children }) {
  return (<html lang="id"><body><Nav /><main>{children}</main><footer className="mu" style={{ textAlign: 'center', padding: 24 }}><Link href="/tentang">Tentang</Link> - <Link href="/syarat">Syarat</Link> - <Link href="/privasi">Privasi</Link></footer></body></html>);
}

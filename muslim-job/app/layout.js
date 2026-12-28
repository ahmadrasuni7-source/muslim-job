import './globals.css';
import Link from 'next/link';
import Nav from '../components/Nav';
export const metadata = { title: 'Muslim Job', description: 'Lowongan imam, marbot, dan pengajar untuk masjid dan yayasan' };
const SKRIP_TEMA = "try{var t=localStorage.getItem('tema');if(t)document.documentElement.dataset.tema=t}catch(e){}";
export default function RootLayout({ children }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: SKRIP_TEMA }} /></head>
      <body>
        <Nav />
        <main>{children}</main>
        <footer className="mu"><Link href="/tentang">Tentang</Link> - <Link href="/syarat">Syarat</Link> - <Link href="/privasi">Privasi</Link> - <Link href="/infaq">Infaq</Link></footer>
      </body>
    </html>);
}

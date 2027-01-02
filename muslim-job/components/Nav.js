'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Lonceng, Beranda, Berkas, Simpan, Pengguna, Plus, Cari, Perisai } from './Ikon';
import Logo from './Logo';
import TemaToggle from './TemaToggle';
const peta = (p) => {
  if (p === '/lowongan' || p.startsWith('/job')) return '/lowongan';
  if (p.startsWith('/pelamar') || p.startsWith('/edit')) return '/lowongan-saya';
  if (p.startsWith('/ustadz')) return '/cari-ustadz';
  return p;
};
export default function Nav() {
  const pathname = usePathname() || '/';
  const [p, setP] = useState(null); const [n, setN] = useState(0); const [baru, setBaru] = useState(false);
  const masuk = useRef(false); const lama = useRef(0);
  const hitung = async () => {
    const { data: c } = await supabase.rpc('jumlah_notifikasi');
    const x = Number(c) || 0;
    if (x > lama.current) { setBaru(true); setTimeout(() => setBaru(false), 1200); }
    lama.current = x; setN(x);
  };
  useEffect(() => {
    const load = async (session) => {
      masuk.current = !!session;
      if (!session) { setP(null); lama.current = 0; return setN(0); }
      const { data } = await supabase.from('profiles').select('role,nama,is_admin').eq('id', session.user.id).single();
      setP(data);
      hitung();
    };
    supabase.auth.getSession().then(({ data }) => load(data.session));
    const { data: s } = supabase.auth.onAuthStateChange((_e, session) => { setTimeout(() => load(session), 0); });
    const t = setInterval(() => { if (masuk.current) hitung(); }, 60000);
    return () => { s.subscription.unsubscribe(); clearInterval(t); };
  }, []);
  let menu = [];
  if (p?.role === 'ustadz') menu = [['/lowongan', 'Beranda', Beranda], ['/lamaran-saya', 'Lamaran', Berkas], ['/tersimpan', 'Tersimpan', Simpan]];
  if (p?.role === 'yayasan') menu = [['/lowongan', 'Beranda', Beranda], ['/lowongan-saya', 'Lowongan', Berkas], ['/pasang', 'Pasang', Plus], ['/cari-ustadz', 'Ustadz', Cari]];
  if (p?.is_admin) menu.push(['/admin', 'Admin', Perisai]);
  if (p) menu.push(['/profil', 'Profil', Pengguna]);
  const aktif = peta(pathname);
  const idx = menu.findIndex(([h]) => aktif === h || (h !== '/' && aktif.startsWith(h)));
  return (<>
    <div className="bar">
      <Link href="/" className="logo"><Logo /><span>Muslim Job</span></Link>
      <nav>
        <TemaToggle />
        {p && <Link href="/notifikasi" className={`lonceng${baru ? ' baru' : ''}`} aria-label={`Notifikasi${n > 0 ? `, ${n} belum dibaca` : ''}`}>
          <Lonceng />{n > 0 && <span className="badge">{n > 9 ? '9+' : n}</span>}</Link>}
        {!p && <Link href="/login" className="masuk-link">Masuk</Link>}
      </nav>
    </div>
    {p && menu.length > 0 && (
      <nav className="nav-bawah" aria-label="Menu utama">
        <span className="indikator" style={{ width: `calc((100% - 12px) / ${menu.length})`, transform: `translateX(${Math.max(idx, 0) * 100}%)`, opacity: idx < 0 ? 0 : 1 }} />
        {menu.map(([href, label, Ikon], i) => (
          <Link key={href} href={href} className={i === idx ? 'aktif' : ''}><Ikon width={22} height={22} /><span>{label}</span></Link>))}
      </nav>)}
  </>);
}

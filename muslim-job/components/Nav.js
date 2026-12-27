'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
export default function Nav() {
  const [p, setP] = useState(null); const [n, setN] = useState(0);
  useEffect(() => {
    const load = async (session) => {
      if (!session) { setP(null); return setN(0); }
      const { data } = await supabase.from('profiles').select('role,nama,is_admin').eq('id', session.user.id).single();
      setP(data);
      const { data: c } = await supabase.rpc('jumlah_notifikasi');
      setN(Number(c) || 0);
    };
    supabase.auth.getSession().then(({ data }) => load(data.session));
    const { data: s } = supabase.auth.onAuthStateChange((_e, session) => { setTimeout(() => load(session), 0); });
    return () => s.subscription.unsubscribe();
  }, []);
  const path = usePathname();
  const menu = [['/', 'Beranda', 'M3 11l9-8 9 8v10h-6v-6H9v6H3z'],
    ...(p?.role === 'yayasan' ? [['/lowongan-saya', 'Lowongan', 'M5 4h14v17H5zM9 9h6M9 14h6'], ['/pasang', 'Pasang', 'M12 5v14M5 12h14'], ['/cari-ustadz', 'Cari ustadz', 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5']] : []),
    ...(p?.role === 'ustadz' ? [['/lamaran-saya', 'Lamaran', 'M3 11l18-8-8 18-2-8z'], ['/tersimpan', 'Tersimpan', 'M6 3h12v18l-6-4-6 4z']] : []),
    p ? ['/profil', 'Profil', 'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c1-8 15-8 16 0'] : ['/login', 'Masuk', 'M10 4h9v16h-9M3 12h11M11 8l4 4-4 4']];
  return (<>
    <header className="bar">
      <Link href="/" className="merek"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 5h14v14H5z"/><path d="M12 2l10 10-10 10L2 12z"/></svg>Muslim Job</Link>
      <div className="atas">
        {p?.is_admin && <Link href="/admin">Admin</Link>}
        {p && <Link href="/notifikasi">Notifikasi{n > 0 ? ` (${n})` : ''}</Link>}
      </div>
    </header>
    <nav className="tab">{menu.map(([h, label, d]) =>
      <Link key={h} href={h} className={path === h ? 'on' : ''}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>{label}</Link>)}
    </nav>
  </>);
}

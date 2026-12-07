'use client';
import Link from 'next/link';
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
  return (
    <div className="bar"><Link href="/"><b>Muslim Job</b></Link>
      <nav>
        {p?.role === 'yayasan' && <><Link href="/lowongan-saya">Lowongan saya</Link><Link href="/pasang">Pasang</Link><Link href="/cari-ustadz">Cari ustadz</Link></>}
        {p?.role === 'ustadz' && <><Link href="/lamaran-saya">Lamaran saya</Link><Link href="/tersimpan">Tersimpan</Link></>}
        {p?.is_admin && <Link href="/admin">Admin</Link>}
        {p && <Link href="/notifikasi">Notifikasi{n > 0 ? ` (${n})` : ''}</Link>}
        {p ? <Link href="/profil">Profil</Link> : <Link href="/login">Masuk</Link>}
      </nav></div>
  );
}

'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Lonceng } from './Ikon';
export default function Nav() {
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
  return (
    <div className="bar"><Link href="/"><b>Muslim Job</b></Link>
      <nav>
        {p?.role === 'yayasan' && <><Link href="/lowongan-saya">Lowongan saya</Link><Link href="/pasang">Pasang</Link><Link href="/cari-ustadz">Cari ustadz</Link></>}
        {p?.role === 'ustadz' && <><Link href="/lamaran-saya">Lamaran saya</Link><Link href="/tersimpan">Tersimpan</Link></>}
        {p?.is_admin && <Link href="/admin">Admin</Link>}
        {p && <Link href="/notifikasi" className={`lonceng${baru ? ' baru' : ''}`} aria-label={`Notifikasi${n > 0 ? `, ${n} belum dibaca` : ''}`}>
          <Lonceng />{n > 0 && <span className="badge">{n > 9 ? '9+' : n}</span>}</Link>}
        {p ? <Link href="/profil">Profil</Link> : <Link href="/login">Masuk</Link>}
      </nav></div>
  );
}

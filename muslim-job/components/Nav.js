'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
export default function Nav() {
  const [p, setP] = useState(null);
  useEffect(() => {
    const load = async (session) => {
      if (!session) return setP(null);
      const { data } = await supabase.from('profiles').select('role,nama,is_admin').eq('id', session.user.id).single();
      setP(data);
    };
    supabase.auth.getSession().then(({ data }) => load(data.session));
    const { data: s } = supabase.auth.onAuthStateChange((_e, session) => {
      setTimeout(() => load(session), 0);
    });
    return () => s.subscription.unsubscribe();
  }, []);
  return (
    <div className="bar"><Link href="/"><b>Muslim Job</b></Link>
      <nav>
        {p?.role === 'yayasan' && <><Link href="/lowongan-saya">Lowongan saya</Link><Link href="/pasang">Pasang</Link><Link href="/cari-ustadz">Cari ustadz</Link></>}
        {p?.role === 'ustadz' && <Link href="/lamaran-saya">Lamaran saya</Link>}
        {p?.is_admin && <Link href="/admin">Admin</Link>}
        {p ? <Link href="/profil">Profil</Link> : <Link href="/login">Masuk</Link>}
      </nav></div>
  );
}

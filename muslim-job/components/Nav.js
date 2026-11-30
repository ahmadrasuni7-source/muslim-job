'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
export default function Nav() {
  const [p, setP] = useState(null);
  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return setP(null);
      const { data } = await supabase.from('profiles').select('role,koin').eq('id', user.id).single();
      setP(data);
    };
    load();
    const { data: s } = supabase.auth.onAuthStateChange(load);
    return () => s.subscription.unsubscribe();
  }, []);
  return (
    <div className="bar"><Link href="/"><b>Muslim Job</b></Link>
      <nav>
        {p?.role === 'yayasan' && <Link href="/pasang">Pasang lowongan</Link>}
        {p ? <Link href="/dompet">{p.koin} koin</Link> : <Link href="/login">Masuk</Link>}
      </nav></div>
  );
}

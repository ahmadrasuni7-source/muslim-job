'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import TombolMorph from '../../components/TombolMorph';
export default function AturSandi() {
  const router = useRouter();
  const [siap, setSiap] = useState(false); const [pw, setPw] = useState(''); const [st, setSt] = useState('diam'); const [msg, setMsg] = useState('');
  useEffect(() => {
    const { data: s } = supabase.auth.onAuthStateChange((e) => { if (e === 'PASSWORD_RECOVERY' || e === 'SIGNED_IN') setSiap(true); });
    supabase.auth.getSession().then(({ data }) => { if (data.session) setSiap(true); });
    return () => s.subscription.unsubscribe();
  }, []);
  const simpan = async () => {
    setMsg('');
    if (pw.length < 8) return setMsg('Kata sandi minimal 8 karakter.');
    setSt('proses');
    const { error } = await supabase.auth.updateUser({ password: pw });
    if (error) { setSt('diam'); return setMsg(error.message); }
    setSt('ok'); setTimeout(() => router.push('/lowongan'), 1300);
  };
  return (<>
    <h2>Kata sandi baru</h2>
    {!siap && <p className="mu">Membuka tautan... Jika tidak berlanjut, minta tautan baru di halaman Lupa kata sandi.</p>}
    {siap && <>
      <input type="password" placeholder="Kata sandi baru (minimal 8 karakter)" value={pw} onChange={e => setPw(e.target.value)} />
      <TombolMorph status={st} onClick={simpan}>Simpan kata sandi</TombolMorph>
      {msg && <p className="err">{msg}</p>}</>}
  </>);
}

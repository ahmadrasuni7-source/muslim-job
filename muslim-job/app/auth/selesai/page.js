'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
export default function Selesai() {
  const router = useRouter(); const [tanya, setTanya] = useState(false); const [msg, setMsg] = useState('');
  useEffect(() => {
    let batal = false; let n = 0;
    const cek = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { if (n++ < 8) return setTimeout(cek, 400); return router.replace('/login'); }
      const { data } = await supabase.from('profiles').select('peran_dikonfirmasi').eq('id', session.user.id).single();
      if (batal) return;
      if (data && data.peran_dikonfirmasi === false) setTanya(true); else router.replace('/lowongan');
    };
    cek();
    return () => { batal = true; };
  }, [router]);
  const pilih = async (r) => {
    setMsg('');
    const { error } = await supabase.rpc('atur_peran', { p_role: r });
    if (error) return setMsg(error.message);
    window.location.assign('/profil');
  };
  if (!tanya) return <p className="mu">Menyelesaikan masuk...</p>;
  return (<>
    <h2>Selamat datang</h2>
    <p className="mu" style={{ marginTop: 0 }}>Anda mendaftar sebagai apa? Pilihan ini hanya dapat ditetapkan sekali.</p>
    <button onClick={() => pilih('ustadz')}>Saya ustadz, mencari pekerjaan</button>
    <button className="sec" onClick={() => pilih('yayasan')}>Saya yayasan atau masjid, mencari ustadz</button>
    {msg && <p className="err">{msg}</p>}
  </>);
}

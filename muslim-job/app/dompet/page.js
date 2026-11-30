'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
export default function Dompet() {
  const router = useRouter(); const [p, setP] = useState(null); const [log, setLog] = useState([]);
  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return router.push('/login');
      setP((await supabase.from('profiles').select('nama,koin').eq('id', user.id).single()).data);
      setLog((await supabase.from('coin_log').select('*').order('created_at', { ascending: false }).limit(30)).data || []);
    })();
  }, [router]);
  if (!p) return <p className="mu">Memuat...</p>;
  return (<>
    <div className="card"><div className="mu">Saldo koin {p.nama}</div><h1 style={{ margin: 0 }}>{p.koin}</h1></div>
    <div className="card"><b>Beli koin: 50 koin Rp20.000</b><p className="mu">Pembayaran otomatis (QRIS) segera hadir. Sementara, hubungi admin untuk isi koin.</p></div>
    <h3>Riwayat</h3>
    {log.map(l => <div key={l.id} className="mu" style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}><span>{l.ket}</span><b>{l.jumlah > 0 ? '+' : ''}{l.jumlah}</b></div>)}
    <button className="sec" onClick={async () => { await supabase.auth.signOut(); router.push('/'); }}>Keluar</button>
  </>);
}

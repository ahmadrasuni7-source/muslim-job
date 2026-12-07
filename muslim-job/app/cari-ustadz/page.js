'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, DAERAH, KEMAMPUAN } from '../../lib/supabase';
import KartuUstadz from '../../components/KartuUstadz';
export default function CariUstadz() {
  const router = useRouter();
  const [ok, setOk] = useState(null); const [d, setD] = useState(''); const [q, setQ] = useState(''); const [km, setKm] = useState('');
  const [list, setList] = useState(null); const [wa, setWa] = useState({}); const [msg, setMsg] = useState('');
  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return router.push('/login');
      const { data } = await supabase.from('profiles').select('role').eq('id', session.user.id).single();
      setOk(data?.role === 'yayasan');
    })();
  }, [router]);
  useEffect(() => {
    if (!ok) return;
    supabase.rpc('cari_ustadz', { p_daerah: d, p_q: q, p_kemampuan: km }).then(({ data, error }) => {
      if (error) setMsg(error.message); else setList(data || []);
    });
  }, [ok, d, q, km]);
  const lihatWa = async (id) => {
    const { data, error } = await supabase.rpc('wa_ustadz', { p_id: id });
    if (error || !data) return setMsg(error?.message || 'Nomor tidak tersedia.');
    setWa({ ...wa, [id]: data });
  };
  if (ok === null) return <p className="mu">Memuat...</p>;
  if (!ok) return <p className="mu">Fitur cari ustadz khusus akun yayasan atau masjid.</p>;
  return (<>
    <h2>Cari ustadz</h2>
    <input placeholder="Cari keahlian, pesantren, atau nama" value={q} onChange={e => setQ(e.target.value)} />
    <div className="row">
      <select value={d} onChange={e => setD(e.target.value)}><option value="">Semua daerah</option>{DAERAH.map(x => <option key={x}>{x}</option>)}</select>
      <select value={km} onChange={e => setKm(e.target.value)}><option value="">Semua kemampuan</option>{KEMAMPUAN.map(x => <option key={x}>{x}</option>)}</select>
    </div>
    {msg && <p className="err">{msg}</p>}
    {list === null && <p className="mu">Memuat...</p>}
    {list?.length === 0 && <p className="mu">Belum ada ustadz yang cocok. Coba ubah filter.</p>}
    {list?.map(p => (
      <KartuUstadz key={p.id} p={p}>
        {wa[p.id] ? <a href={`https://wa.me/${wa[p.id]}`}><button>Chat WhatsApp: +{wa[p.id]}</button></a>
          : <button className="sec" onClick={() => lihatWa(p.id)}>Lihat nomor WA</button>}
      </KartuUstadz>))}
  </>);
}

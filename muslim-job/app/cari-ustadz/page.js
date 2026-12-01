'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, DAERAH } from '../../lib/supabase';
export default function CariUstadz() {
  const router = useRouter();
  const [ok, setOk] = useState(null); const [d, setD] = useState(''); const [q, setQ] = useState('');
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
    supabase.rpc('cari_ustadz', { p_daerah: d, p_q: q }).then(({ data, error }) => {
      if (error) setMsg(error.message); else setList(data || []);
    });
  }, [ok, d, q]);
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
    <select value={d} onChange={e => setD(e.target.value)}><option value="">Semua daerah</option>{DAERAH.map(x => <option key={x}>{x}</option>)}</select>
    {msg && <p className="err">{msg}</p>}
    {list === null && <p className="mu">Memuat...</p>}
    {list?.length === 0 && <p className="mu">Belum ada ustadz yang cocok. Coba ubah filter.</p>}
    {list?.map(p => (
      <div key={p.id} className="card">
        <b>{p.nama}</b><div className="mu">{p.domisili || 'Domisili belum diisi'}</div>
        {p.pendidikan && <p style={{ margin: '8px 0 0' }}><b>Pendidikan:</b> {p.pendidikan}</p>}
        {p.pesantren && <p style={{ margin: '4px 0 0' }}><b>Pesantren/sanad:</b> {p.pesantren}</p>}
        {p.keahlian && <p style={{ margin: '4px 0 0' }}><b>Keahlian:</b> {p.keahlian}</p>}
        {p.hafalan != null && <p style={{ margin: '4px 0 0' }}><b>Hafalan:</b> {p.hafalan} juz</p>}
        {p.pengalaman && <p style={{ margin: '4px 0 0' }}><b>Pengalaman:</b> {p.pengalaman}</p>}
        {p.bio && <p style={{ margin: '4px 0 0' }} className="mu">{p.bio}</p>}
        {wa[p.id] ? <a href={`https://wa.me/${wa[p.id]}`}><button>Chat WhatsApp: +{wa[p.id]}</button></a>
          : <button className="sec" onClick={() => lihatWa(p.id)}>Lihat nomor WA</button>}
      </div>))}
  </>);
}

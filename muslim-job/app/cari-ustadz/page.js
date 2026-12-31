'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, DAERAH, KEMAMPUAN, urlBerkas } from '../../lib/supabase';
import KartuUstadz from '../../components/KartuUstadz';
import TombolHubungi from '../../components/TombolHubungi';
export default function CariUstadz() {
  const router = useRouter();
  const [ok, setOk] = useState(null); const [d, setD] = useState(''); const [q, setQ] = useState(''); const [km, setKm] = useState(''); const [sn, setSn] = useState('');
  const [list, setList] = useState(null); const [msg, setMsg] = useState(''); const [berkas, setBerkas] = useState({ foto: {}, cv: {} });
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
    (async () => {
      const { data, error } = await supabase.rpc('cari_ustadz', { p_daerah: d, p_q: q, p_kemampuan: km, p_status: sn });
      if (error) { setList(undefined); return setMsg('Gagal memuat data ustadz: ' + error.message); }
      setMsg(''); setList(data || []);
      const [foto, cv] = await Promise.all([urlBerkas('foto', (data || []).map(x => x.foto_path)), urlBerkas('cv', (data || []).map(x => x.cv_path))]);
      setBerkas({ foto, cv });
    })();
  }, [ok, d, q, km, sn]);
  if (ok === null) return <div className="card skel" style={{ height: 120 }} />;
  if (!ok) return <p className="mu">Fitur cari ustadz khusus akun yayasan atau masjid.</p>;
  return (<>
    <h2>Cari ustadz</h2>
    <input placeholder="Cari keahlian, pesantren, atau nama" value={q} onChange={e => setQ(e.target.value)} />
    <div className="row">
      <select value={d} onChange={e => setD(e.target.value)}><option value="">Daerah</option>{DAERAH.map(x => <option key={x}>{x}</option>)}</select>
      <select value={km} onChange={e => setKm(e.target.value)}><option value="">Kemampuan</option>{KEMAMPUAN.map(x => <option key={x}>{x}</option>)}</select>
    </div>
    <select value={sn} onChange={e => setSn(e.target.value)}><option value="">Status pernikahan</option><option value="menikah">Menikah</option><option value="belum menikah">Belum menikah</option></select>
    {msg && <p className="err">{msg}</p>}
    {list === null && [0, 1].map(i => <div key={i} className="card skel" style={{ height: 150 }} />)}
    {list?.length === 0 && <p className="mu">Belum ada ustadz yang cocok. Coba ubah filter.</p>}
    {list?.map(p => (
      <KartuUstadz key={p.id} p={p} idUstadz={p.id} foto={berkas.foto[p.foto_path]} cvUrl={berkas.cv[p.cv_path]}>
        <TombolHubungi id={p.id} nama={p.nama} />
      </KartuUstadz>))}
  </>);
}

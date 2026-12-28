'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase, STATUS, STATUS_LABEL, urlBerkas } from '../../../lib/supabase';
import KartuUstadz from '../../../components/KartuUstadz';
import TombolHubungi from '../../../components/TombolHubungi';
import useAjakInfaq from '../../../components/useAjakInfaq';
function Kartu({ p, foto, cv, judul }) {
  const ajak = useAjakInfaq('Tutup dan lanjutkan');
  const [st, setSt] = useState(p.status); const [cat, setCat] = useState(p.catatan || ''); const [msg, setMsg] = useState('');
  const simpan = async () => {
    if ((st === 'Accepted' || st === 'Hired') && p.status !== st) await ajak.tanya();
    const { error } = await supabase.rpc('ubah_status_lamaran', { p_app: p.app_id, p_status: st, p_catatan: cat });
    setMsg(error ? error.message : 'Tersimpan.');
  };
  return (
    <KartuUstadz p={p} idUstadz={p.user_id} foto={foto} cvUrl={cv} info={`melamar ${new Date(p.tgl).toLocaleDateString('id-ID')}`}>
      {p.pesan && <p style={{ margin: '8px 0 0' }}><b>Pesan pelamar:</b> {p.pesan}</p>}
      {p.konfirmasi_ustadz && <div className="ajak"><b>Alhamdulillah</b>, penempatan terkonfirmasi kedua pihak. <Link href="/infaq"><u>Berinfaq untuk Muslim Job</u></Link></div>}
      <TombolHubungi id={p.user_id} nama={p.nama} judul={judul} />
      <label className="mu" style={{ display: 'block', marginTop: 10 }}>Status lamaran</label>
      <select value={st} onChange={e => setSt(e.target.value)}>{STATUS.map(x => <option key={x} value={x}>{STATUS_LABEL[x]}</option>)}</select>
      <textarea rows={2} placeholder="Catatan internal (tidak terlihat pelamar)" value={cat} onChange={e => setCat(e.target.value)} />
      <button className="sec" onClick={simpan}>Simpan status dan catatan</button>
      {msg && <p className={msg === 'Tersimpan.' ? 'mu' : 'err'}>{msg}</p>}
      {ajak.sheet}
    </KartuUstadz>);
}
export default function Pelamar() {
  const { id } = useParams(); const router = useRouter();
  const [list, setList] = useState(null); const [msg, setMsg] = useState(''); const [berkas, setBerkas] = useState({ foto: {}, cv: {} }); const [judul, setJudul] = useState('');
  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return router.push('/login');
      const { data, error } = await supabase.rpc('pelamar_lowongan', { p_job: Number(id) });
      if (error) return setMsg(error.message);
      setList(data || []);
      const [foto, cv] = await Promise.all([urlBerkas('foto', (data || []).map(x => x.foto_path)), urlBerkas('cv', (data || []).map(x => x.cv_path))]);
      setBerkas({ foto, cv });
      const { data: saya } = await supabase.rpc('lowongan_saya');
      setJudul((saya || []).find(x => String(x.id) === String(id))?.judul || '');
    })();
  }, [id, router]);
  if (msg) return <p className="err">{msg}</p>;
  if (!list) return <div className="card skel" style={{ height: 160 }} />;
  return (<>
    <h2>Pelamar ({list.length})</h2>
    {judul && <p className="mu">{judul}</p>}
    {list.length === 0 && <p className="mu">Belum ada pelamar. Bagikan lowongan ini ke grup WhatsApp agar lebih cepat terisi.</p>}
    {list.map(p => <Kartu key={p.app_id} p={p} judul={judul} foto={berkas.foto[p.foto_path]} cv={berkas.cv[p.cv_path]} />)}
  </>);
}

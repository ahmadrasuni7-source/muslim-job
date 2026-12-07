'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase, STATUS, STATUS_LABEL } from '../../../lib/supabase';
function Kartu({ p }) {
  const [st, setSt] = useState(p.status); const [cat, setCat] = useState(p.catatan || ''); const [msg, setMsg] = useState('');
  const simpan = async () => {
    const { error } = await supabase.rpc('ubah_status_lamaran', { p_app: p.app_id, p_status: st, p_catatan: cat });
    setMsg(error ? error.message : 'Tersimpan.');
  };
  const baris = (n, v) => v ? <p style={{ margin: '4px 0 0' }}><b>{n}:</b> {v}</p> : null;
  return (
    <div className="card">
      <b>{p.nama}</b>
      <div className="mu">{p.domisili || 'Domisili belum diisi'} - melamar {new Date(p.tgl).toLocaleDateString('id-ID')}</div>
      {baris('Pendidikan', p.pendidikan)}{baris('Pesantren/sanad', p.pesantren)}{baris('Keahlian', p.keahlian)}
      {p.hafalan != null && baris('Hafalan', `${p.hafalan} juz`)}{baris('Pengalaman', p.pengalaman)}
      {p.bio && <p className="mu" style={{ margin: '4px 0 0' }}>{p.bio}</p>}
      {p.pesan && <p style={{ margin: '8px 0 0' }}><b>Pesan pelamar:</b> {p.pesan}</p>}
      <a href={`https://wa.me/${p.wa}`}><button>Chat WhatsApp</button></a>
      <label className="mu" style={{ display: 'block', marginTop: 10 }}>Status lamaran</label>
      <select value={st} onChange={e => setSt(e.target.value)}>{STATUS.map(x => <option key={x} value={x}>{STATUS_LABEL[x]}</option>)}</select>
      <textarea rows={2} placeholder="Catatan internal (tidak terlihat pelamar)" value={cat} onChange={e => setCat(e.target.value)} />
      <button className="sec" onClick={simpan}>Simpan status dan catatan</button>
      {msg && <p className={msg === 'Tersimpan.' ? 'mu' : 'err'}>{msg}</p>}
    </div>);
}
export default function Pelamar() {
  const { id } = useParams(); const router = useRouter();
  const [list, setList] = useState(null); const [msg, setMsg] = useState('');
  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return router.push('/login');
      const { data, error } = await supabase.rpc('pelamar_lowongan', { p_job: Number(id) });
      if (error) return setMsg(error.message);
      setList(data || []);
    })();
  }, [id, router]);
  if (msg) return <p className="err">{msg}</p>;
  if (!list) return <p className="mu">Memuat...</p>;
  return (<>
    <h2>Pelamar ({list.length})</h2>
    {list.length === 0 && <p className="mu">Belum ada pelamar. Bagikan lowongan ini ke grup WhatsApp agar lebih cepat terisi.</p>}
    {list.map(p => <Kartu key={p.app_id} p={p} />)}
  </>);
}

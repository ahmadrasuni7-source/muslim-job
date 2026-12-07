'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase, DAERAH, KATEGORI, JENIS_KERJA } from '../lib/supabase';
export default function Beranda() {
  const [q, setQ] = useState(''); const [d, setD] = useState(''); const [k, setK] = useState(''); const [jk, setJk] = useState('');
  const [list, setList] = useState(null);
  useEffect(() => {
    let r = supabase.from('jobs_public').select('*').order('created_at', { ascending: false }).limit(50);
    if (d) r = r.eq('daerah', d);
    if (k) r = r.eq('kategori', k);
    if (jk) r = r.eq('jenis_kerja', jk);
    if (q) r = r.or(`judul.ilike.%${q}%,kota.ilike.%${q}%`);
    r.then(({ data }) => setList(data || []));
  }, [q, d, k, jk]);
  return (<>
    <h2>Temukan lowongan untuk ustadz</h2>
    <input placeholder="Cari judul atau kota" value={q} onChange={e => setQ(e.target.value)} />
    <div className="row">
      <select value={d} onChange={e => setD(e.target.value)}><option value="">Semua daerah</option>{DAERAH.map(x => <option key={x}>{x}</option>)}</select>
      <select value={k} onChange={e => setK(e.target.value)}><option value="">Semua kategori</option>{KATEGORI.map(x => <option key={x}>{x}</option>)}</select>
    </div>
    <select value={jk} onChange={e => setJk(e.target.value)}><option value="">Semua jenis kerja</option>{JENIS_KERJA.map(x => <option key={x}>{x}</option>)}</select>
    {list === null && <p className="mu">Memuat...</p>}
    {list?.length === 0 && <p className="mu">Belum ada lowongan yang cocok. Coba ubah filter.</p>}
    {list?.map(j => (
      <Link key={j.id} href={`/job/${j.id}`} className="card">
        <b>{j.judul}</b><div className="mu">{j.yayasan} - {[j.kota, j.daerah].filter(Boolean).join(', ')}</div>
        <div className="gaji">{j.gaji}</div>
        <span className="tag">{j.kategori}</span>{j.jenis_kerja && <span className="tag">{j.jenis_kerja}</span>}
        {j.jarak_jauh && <span className="tag">Jarak jauh</span>}{j.verified && <span className="tag">Terverifikasi</span>}
      </Link>))}
  </>);
}

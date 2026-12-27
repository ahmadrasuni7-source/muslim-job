'use client';
import Link from 'next/link';
import Angka from '../components/Angka';
import { useEffect, useState } from 'react';
import { supabase, DAERAH, KATEGORI, JENIS_KERJA, FASILITAS, GAJI_OPSI } from '../lib/supabase';
const AWAL = { daerah: '', kategori: '', jenis: '', gaji: '', fasilitas: '', jauh: false, verif: false };
const Pilih = ({ v, set, ph, opsi }) => (
  <select value={v} onChange={e => set(e.target.value)}>
    <option value="">{ph}</option>
    {opsi.map(o => Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o}>{o}</option>)}
  </select>);
export default function Beranda() {
  const [q, setQ] = useState(''); const [f, setF] = useState(AWAL); const [list, setList] = useState(null);
  const set = k => v => setF({ ...f, [k]: v });
  const aktif = JSON.stringify(f) !== JSON.stringify(AWAL);
  useEffect(() => {
    let r = supabase.from('jobs_public').select('*').order('created_at', { ascending: false }).limit(50);
    if (f.daerah) r = r.eq('daerah', f.daerah);
    if (f.kategori) r = r.eq('kategori', f.kategori);
    if (f.jenis) r = r.eq('jenis_kerja', f.jenis);
    if (f.gaji) r = r.gte('gaji_atas', Number(f.gaji));
    if (f.fasilitas) r = r.contains('fasilitas_tag', [f.fasilitas]);
    if (f.jauh) r = r.eq('jarak_jauh', true);
    if (f.verif) r = r.eq('verified', true);
    if (q) r = r.or(`judul.ilike.%${q}%,kota.ilike.%${q}%`);
    r.then(({ data }) => setList(data || []));
  }, [q, f]);
  return (<>
    <section className="hero">
      <h2>Temukan lowongan untuk ustadz</h2>
      <p>Imam, marbot, dan pengajar di masjid serta yayasan</p>
      <input placeholder="Cari judul atau kota" value={q} onChange={e => setQ(e.target.value)} />
    </section>
    <div className="chips">
      <Pilih v={f.daerah} set={set('daerah')} ph="Daerah" opsi={DAERAH} />
      <Pilih v={f.kategori} set={set('kategori')} ph="Kategori" opsi={KATEGORI} />
      <Pilih v={f.jenis} set={set('jenis')} ph="Jenis kerja" opsi={JENIS_KERJA} />
      <Pilih v={f.gaji} set={set('gaji')} ph="Gaji" opsi={GAJI_OPSI} />
      <Pilih v={f.fasilitas} set={set('fasilitas')} ph="Fasilitas" opsi={FASILITAS} />
      <button className={`chip${f.jauh ? ' on' : ''}`} onClick={() => set('jauh')(!f.jauh)}>Jarak jauh</button>
      <button className={`chip${f.verif ? ' on' : ''}`} onClick={() => set('verif')(!f.verif)}>Terverifikasi</button>
      {aktif && <button className="chip" onClick={() => setF(AWAL)}>Hapus filter</button>}
    </div>
    {list === null && <p className="mu">Memuat...</p>}
    {list?.length > 0 && <p className="mu"><Angka n={list.length} /> lowongan ditampilkan</p>}
    {list?.length === 0 && <p className="mu">Belum ada lowongan yang cocok. Coba ubah filter.</p>}
    {list?.map(j => (
      <Link key={j.id} href={`/job/${j.id}`} className="card">
        <b>{j.judul}</b><div className="mu">{j.yayasan} - {[j.kota, j.daerah].filter(Boolean).join(', ')}</div>
        <div className="gaji">{j.gaji}</div>
        <span className="tag">{j.kategori}</span>{j.jenis_kerja && <span className="tag">{j.jenis_kerja}</span>}
        {j.jarak_jauh && <span className="tag">Jarak jauh</span>}{j.verified && <span className="tag">Terverifikasi</span>}
        {j.fasilitas_tag?.slice(0, 3).map(t => <span key={t} className="tag">{t}</span>)}
      </Link>))}
  </>);
}

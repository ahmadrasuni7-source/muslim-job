'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase, DAERAH, KATEGORI, JENIS_KERJA, FASILITAS, GAJI_OPSI, FILTER_TGL, tglRelatif } from '../../lib/supabase';
import Angka from '../../components/Angka';
import KelengkapanProfil from '../../components/KelengkapanProfil';
import useKategori from '../../components/useKategori';
import { Masjid, Kunci, Buku, Gedung } from '../../components/Ikon';
const AWAL = { daerah: '', kategori: '', jenis: '', gaji: '', fasilitas: '', tgl: '', jauh: false, verif: false };
const UBIN = [['Imam dan ibadah', 'Imam', Masjid], ['Pengurus masjid', 'Marbot', Kunci], ['Pendidikan Islam', 'Guru', Buku], ['Pesantren', 'Pesantren', Gedung]];
const Pilih = ({ v, set, ph, opsi }) => (
  <select value={v} onChange={e => set(e.target.value)}>
    <option value="">{ph}</option>
    {opsi.map(o => Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o}>{o}</option>)}
  </select>);
const Bintang = () => (
  <svg className="bintang" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">
    <path d="M50 2l9 22 23-9-9 23 22 9-22 9 9 23-23-9-9 22-9-22-23 9 9-23-22-9 22-9-9-23 23 9z" /></svg>);
export default function Beranda() {
  const [q, setQ] = useState(''); const [f, setF] = useState(AWAL); const [list, setList] = useState(null); const [stat, setStat] = useState(null); const [profil, setProfil] = useState(null); const kategori = useKategori();
  const [gagal, setGagal] = useState(false); const [ulang, setUlang] = useState(0);
  const set = k => v => setF({ ...f, [k]: v });
  const aktif = JSON.stringify(f) !== JSON.stringify(AWAL);
  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
      if (data) setProfil(data);
    })();
  }, []);
  useEffect(() => { supabase.rpc('statistik_publik').then(({ data }) => setStat(data?.[0] || null)); }, []);
  useEffect(() => {
    let batal = false; setGagal(false);
    let r = supabase.from('jobs_public').select('*').order('created_at', { ascending: false }).limit(50);
    if (f.daerah) r = r.eq('daerah', f.daerah);
    if (f.kategori) r = r.eq('kategori', f.kategori);
    if (f.jenis) r = r.eq('jenis_kerja', f.jenis);
    if (f.gaji) r = r.gte('gaji_atas', Number(f.gaji));
    if (f.fasilitas) r = r.contains('fasilitas_tag', [f.fasilitas]);
    if (f.tgl) r = r.gte('created_at', new Date(Date.now() - Number(f.tgl) * 86400000).toISOString());
    if (f.jauh) r = r.eq('jarak_jauh', true);
    if (f.verif) r = r.eq('verified', true);
    if (q) r = r.or(`judul.ilike.%${q}%,kota.ilike.%${q}%`);
    r.then(({ data, error }) => {
      if (batal) return;
      if (error) { setGagal(true); setList(undefined); } else setList(data || []);
    });
    return () => { batal = true; };
  }, [q, f, ulang]);
  return (<>
    <div className="hero">
      <Bintang />
      <div className="salam">Assalamu&rsquo;alaikum</div>
      <div><span className="besar"><Angka nilai={stat?.lowongan ?? 0} /></span> <span className="mu">lowongan tersedia</span></div>
      <div className="mini">
        <div><b><Angka nilai={stat?.ustadz ?? 0} /></b>ustadz</div>
        <div><b><Angka nilai={stat?.yayasan ?? 0} /></b>lembaga</div>
        <div><b><Angka nilai={stat?.diterima ?? 0} /></b>penempatan</div>
      </div>
    </div>
    {profil && <KelengkapanProfil profil={profil} role={profil.role} ringkas />}
    <div className="ubin">
      {UBIN.map(([nilai, label, Ikon]) => (
        <button key={nilai} className={`ubin-item${f.kategori === nilai ? ' on' : ''}`} onClick={() => set('kategori')(f.kategori === nilai ? '' : nilai)}>
          <Ikon width={24} height={24} />{label}</button>))}
    </div>
    <input placeholder="Cari judul atau kota" value={q} onChange={e => setQ(e.target.value)} />
    <div className="chips">
      <Pilih v={f.daerah} set={set('daerah')} ph="Daerah" opsi={DAERAH} />
      <Pilih v={f.kategori} set={set('kategori')} ph="Kategori" opsi={kategori} />
      <Pilih v={f.jenis} set={set('jenis')} ph="Jenis kerja" opsi={JENIS_KERJA} />
      <Pilih v={f.gaji} set={set('gaji')} ph="Gaji" opsi={GAJI_OPSI} />
      <Pilih v={f.fasilitas} set={set('fasilitas')} ph="Fasilitas" opsi={FASILITAS} />
      <Pilih v={f.tgl} set={set('tgl')} ph="Tanggal upload" opsi={FILTER_TGL} />
      <button className={`chip${f.jauh ? ' on' : ''}`} onClick={() => set('jauh')(!f.jauh)}>Jarak jauh</button>
      <button className={`chip${f.verif ? ' on' : ''}`} onClick={() => set('verif')(!f.verif)}>Terverifikasi</button>
      {aktif && <button className="chip" onClick={() => setF(AWAL)}>Hapus filter</button>}
    </div>
    {list === null && [0, 1, 2].map(i => <div key={i} className="card skel" style={{ height: 104 }} />)}
    {gagal && <div className="card"><p className="err">Gagal memuat lowongan. Periksa koneksi internet Anda.</p>
      <button className="sec" onClick={() => { setList(null); setUlang(ulang + 1); }}>Coba lagi</button></div>}
    {list?.length === 0 && <p className="mu">Belum ada lowongan yang cocok. Coba ubah filter.</p>}
    {list?.map((j, i) => (
      <Link key={j.id} href={`/job/${j.id}`} className="card masuk" style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}>
        <b>{j.judul}</b><div className="mu">{j.yayasan} - {[j.kota, j.daerah].filter(Boolean).join(', ')}</div>
        <div className="gaji">{j.gaji}</div>
        <div style={{ marginTop: 6 }}>
          <span className="tag">{j.kategori}</span>{j.jenis_kerja && <span className="tag">{j.jenis_kerja}</span>}
          {j.jarak_jauh && <span className="tag">Jarak jauh</span>}{j.verified && <span className="tag">Terverifikasi</span>}
          {j.fasilitas_tag?.slice(0, 3).map(t => <span key={t} className="tag">{t}</span>)}</div>
        <div className="mu" style={{ marginTop: 4 }}>Diunggah {tglRelatif(j.created_at)}</div>
      </Link>))}
  </>);
}

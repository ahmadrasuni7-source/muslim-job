'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, aman } from '../../lib/supabase';
const tgl = d => new Date(d).toLocaleDateString('id-ID');
export default function Admin() {
  const router = useRouter();
  const [ok, setOk] = useState(null); const [tab, setTab] = useState('ringkas');
  const [r, setR] = useState(null); const [users, setUsers] = useState([]); const [jobs, setJobs] = useState([]);
  const [laporan, setLaporan] = useState([]); const [q, setQ] = useState(''); const [msg, setMsg] = useState('');
  const muatUsers = async (s) => { const { data } = await supabase.rpc('admin_pengguna', { p_q: s }); setUsers(data || []); };
  const muatJobs = async () => { const { data } = await supabase.rpc('admin_lowongan'); setJobs(data || []); };
  const muatLaporan = async () => { const { data } = await supabase.rpc('admin_laporan'); setLaporan(data || []); };
  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return router.push('/login');
      const { data } = await supabase.rpc('admin_ringkas');
      if (!data || !data.length) return setOk(false);
      setR(data[0]); setOk(true); muatUsers(''); muatJobs(); muatLaporan();
    })();
  }, [router]);
  const aksi = async (fn, args, after) => {
    setMsg('');
    const { error } = await supabase.rpc(fn, args);
    if (error) setMsg(error.message); else after();
  };
  if (ok === null) return <p className="mu">Memuat...</p>;
  if (!ok) return <p className="mu">Halaman ini khusus admin.</p>;
  const stat = [['Ustadz terdaftar', r.ustadz], ['Ustadz profil lengkap', r.ustadz_lengkap], ['Yayasan terdaftar', r.yayasan], ['Lowongan tayang', r.lowongan_aktif], ['Total lamaran', r.lamaran]];
  return (<>
    <h2>Admin</h2>
    <div className="row">
      {[['ringkas', 'Ringkasan'], ['pengguna', 'Pengguna'], ['lowongan', 'Lowongan'], ['laporan', `Laporan (${laporan.filter(l => l.status === 'baru').length})`]].map(([k, n]) =>
        <button key={k} className={tab === k ? '' : 'sec'} onClick={() => setTab(k)}>{n}</button>)}
    </div>
    {msg && <p className="err">{msg}</p>}
    {tab === 'ringkas' && <div style={{ marginTop: 12 }}>{stat.map(([n, v]) =>
      <div key={n} className="card"><div className="mu">{n}</div><h2 style={{ margin: 0 }}>{v}</h2></div>)}</div>}
    {tab === 'pengguna' && <div style={{ marginTop: 12 }}>
      <input placeholder="Cari nama, email, atau daerah" value={q} onChange={e => { setQ(e.target.value); muatUsers(e.target.value); }} />
      {users.map(u => (
        <div key={u.id} className="card">
          <b>{u.nama || '(belum isi nama)'}</b>
          <div className="mu">{u.email}</div>
          <div className="mu">{u.domisili || 'Domisili kosong'} - WA: {u.wa || 'kosong'} - daftar {tgl(u.created_at)}</div>
          <div style={{ margin: '6px 0' }}><span className="tag">{u.role}</span>{u.verified && <span className="tag">Terverifikasi</span>}</div>
          {u.role === 'yayasan' && <div className="mu">{u.jenis_lembaga || 'Jenis kosong'} - {u.alamat || 'alamat kosong'} - status: {u.verif_status}
            {aman(u.verif_dokumen) && <> - <a href={aman(u.verif_dokumen)} target="_blank" rel="noopener noreferrer"><u>lihat bukti</u></a></>}</div>}
          {u.role === 'yayasan'
            ? <div className="row">
                <button className="sec" onClick={() => aksi('admin_set_verif', { p_id: u.id, p_status: 'terverifikasi', p_catatan: '' }, () => muatUsers(q))}>Setujui</button>
                <button className="sec" onClick={() => { const c = prompt('Alasan belum disetujui?'); if (c !== null) aksi('admin_set_verif', { p_id: u.id, p_status: 'ditolak', p_catatan: c }, () => muatUsers(q)); }}>Tolak</button></div>
            : <button className="sec" onClick={() => aksi('admin_verifikasi', { p_id: u.id, p_val: !u.verified }, () => muatUsers(q))}>
                {u.verified ? 'Cabut verifikasi' : 'Verifikasi'}</button>}
        </div>))}
    </div>}
    {tab === 'lowongan' && <div style={{ marginTop: 12 }}>
      {jobs.length === 0 && <p className="mu">Belum ada lowongan.</p>}
      {jobs.map(j => {
        const tayang = j.aktif && new Date(j.expires_at) > new Date();
        return (
          <div key={j.id} className="card">
            <b>{j.judul}</b>
            <div className="mu">{j.yayasan} - {j.daerah} - WA: {j.wa}</div>
            <div style={{ margin: '6px 0' }}>
              <span className="tag">{tayang ? 'Tayang' : 'Tidak tayang'}</span>
              <span className="tag">{j.jumlah_pelamar} pelamar</span>
              {j.verified && <span className="tag">Yayasan terverifikasi</span>}</div>
            <div className="row">
              <Link href={`/job/${j.id}`}><button className="sec">Lihat</button></Link>
              <button className="sec" onClick={() => aksi('admin_set_lowongan', { p_id: j.id, p_aktif: !j.aktif }, muatJobs)}>{j.aktif ? 'Tutup' : 'Buka'}</button>
            </div>
            <button className="sec" onClick={() => { if (confirm('Hapus lowongan ini permanen?')) aksi('admin_hapus_lowongan', { p_id: j.id }, muatJobs); }}>Hapus</button>
          </div>);
      })}
    </div>}
    {tab === 'laporan' && <div style={{ marginTop: 12 }}>
      {laporan.length === 0 && <p className="mu">Belum ada laporan.</p>}
      {laporan.map(l => (
        <div key={l.id} className="card">
          <b>{l.judul}</b><div className="mu">{l.alasan} - {tgl(l.created_at)}</div>
          {l.detail && <p style={{ margin: '6px 0 0' }}>{l.detail}</p>}
          <div style={{ margin: '6px 0' }}><span className="tag">{l.status}</span></div>
          <div className="row">
            <Link href={`/job/${l.job_id}`}><button className="sec">Lihat lowongan</button></Link>
            {l.status === 'baru' && <button className="sec" onClick={() => aksi('admin_selesai_laporan', { p_id: l.id }, muatLaporan)}>Tandai selesai</button>}
          </div>
          <button className="sec" onClick={() => aksi('admin_set_lowongan', { p_id: l.job_id, p_aktif: false }, () => { muatJobs(); muatLaporan(); })}>Tutup lowongan ini</button>
        </div>))}
    </div>}
  </>);
}

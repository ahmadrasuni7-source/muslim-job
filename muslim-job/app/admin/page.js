'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, aman, rupiah, DAERAH, STATUS_LABEL } from '../../lib/supabase';
import Angka from '../../components/Angka';
const tgl = d => new Date(d).toLocaleDateString('id-ID');
const TAB = [['ringkas', 'Ringkasan'], ['statistik', 'Statistik'], ['yayasan', 'Yayasan'], ['ustadz', 'Ustadz'], ['lowongan', 'Lowongan'], ['diterima', 'Diterima'], ['laporan', 'Laporan'], ['infaq', 'Infaq'], ['kategori', 'Kategori'], ['kesalahan', 'Kesalahan']];
export default function Admin() {
  const router = useRouter();
  const [ok, setOk] = useState(null); const [tab, setTab] = useState('ringkas'); const [r, setR] = useState(null);
  const [data, setData] = useState({ yayasan: [], ustadz: [] }); const [jobs, setJobs] = useState([]); const [laporan, setLaporan] = useState([]); const [terima, setTerima] = useState([]); const [infaq, setInfaq] = useState([]); const [rek, setRek] = useState(''); const [errs, setErrs] = useState([]); const [statistik, setStatistik] = useState(null); const [kats, setKats] = useState([]); const [katBaru, setKatBaru] = useState(''); const [ajakAktif, setAjakAktif] = useState('true'); const [jeda, setJeda] = useState('7');
  const [q, setQ] = useState(''); const [d, setD] = useState(''); const [msg, setMsg] = useState(''); const [sibuk, setSibuk] = useState(false);
  const muatJobs = async () => { const { data: x } = await supabase.rpc('admin_lowongan'); setJobs(x || []); };
  const muatLaporan = async () => { const { data: x } = await supabase.rpc('admin_laporan'); setLaporan(x || []); };
  const muatInfaq = async () => {
    const { data: x } = await supabase.rpc('admin_infaq'); setInfaq(x || []);
    const { data: pg } = await supabase.rpc('admin_pengaturan'); setRek((pg || []).find(y => y.kunci === 'infaq_rekening')?.nilai || '');
    setAjakAktif((pg || []).find(y => y.kunci === 'infaq_ajak_aktif')?.nilai || 'true');
    setJeda((pg || []).find(y => y.kunci === 'infaq_jeda_hari')?.nilai || '7');
  };
  const muatErr = async () => { const { data: x } = await supabase.rpc('admin_error'); setErrs(x || []); };
  const muatStat = async () => { const { data: x } = await supabase.rpc('admin_statistik'); setStatistik(x || null); };
  const muatKat = async () => { const { data: x } = await supabase.rpc('admin_kategori'); setKats(x || []); };
  const muatData = async (role) => { const { data: x } = await supabase.rpc('admin_data', { p_role: role, p_daerah: d, p_q: q }); setData(prev => ({ ...prev, [role]: x || [] })); };
  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return router.push('/login');
      const { data: x } = await supabase.rpc('admin_ringkas');
      if (!x || !x.length) return setOk(false);
      setR(x[0]); setOk(true); muatJobs(); muatLaporan();
      supabase.rpc('admin_diterima').then(({ data: t }) => setTerima(t || []));
      muatInfaq(); muatStat(); muatKat(); muatErr();
    })();
  }, [router]);
  useEffect(() => { if (ok && (tab === 'yayasan' || tab === 'ustadz')) muatData(tab); }, [ok, tab, q, d]);
  const aksi = async (fn, args, after) => { setMsg(''); const { error } = await supabase.rpc(fn, args); if (error) setMsg(error.message); else after(); };
  const unduh = async () => {
    setMsg(''); setSibuk(true);
    try {
      const { data: x, error } = await supabase.rpc('admin_cadangan');
      if (error) throw error;
      const XLSX = await import('xlsx');
      const wb = XLSX.utils.book_new();
      Object.entries(x).forEach(([nama, baris]) => {
        const rows = (baris || []).map(r => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Array.isArray(v) ? v.join(', ') : (v && typeof v === 'object' ? JSON.stringify(v) : v)])));
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), nama.slice(0, 31));
      });
      XLSX.writeFile(wb, `cadangan-muslimjob-${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (e) { setMsg(e.message || 'Gagal membuat cadangan.'); }
    setSibuk(false);
  };
  if (ok === null) return <div className="card skel" style={{ height: 120 }} />;
  if (!ok) return <p className="mu">Halaman ini khusus admin.</p>;
  const stat = [['Ustadz terdaftar', r.ustadz], ['Ustadz profil lengkap', r.ustadz_lengkap], ['Yayasan terdaftar', r.yayasan], ['Lowongan tayang', r.lowongan_aktif], ['Total lamaran', r.lamaran], ['Diterima atau mulai bekerja', terima.length]];
  const Filter = () => (<>
    <input placeholder="Cari nama, email, atau kabupaten" value={q} onChange={e => setQ(e.target.value)} />
    <select value={d} onChange={e => setD(e.target.value)}><option value="">Daerah</option>{DAERAH.map(x => <option key={x}>{x}</option>)}</select></>);
  return (<>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,flexWrap:'wrap'}}><h2>Admin</h2><Link href="/admin/rekrutmen"><button style={{width:'auto'}}>Ruang Rekrutmen →</button></Link></div>
    <div className="chips">{TAB.map(([k, n]) => <button key={k} className={`chip${tab === k ? ' on' : ''}`} onClick={() => setTab(k)}>
      {k === 'laporan' ? `Laporan (${laporan.filter(l => l.status === 'baru').length})` : n}</button>)}</div>
    {msg && <p className="err">{msg}</p>}
    {tab === 'ringkas' && stat.map(([n, v]) => <div key={n} className="card masuk"><div className="mu">{n}</div><h2 style={{ margin: 0 }}><Angka nilai={v} /></h2></div>)}
    {tab === 'ringkas' && <div className="card"><b>Cadangan data</b>
      <p className="mu" style={{ margin: '4px 0' }}>Mengunduh semua data pengguna, lowongan, lamaran, infaq, dan laporan ke satu file Excel. File berisi data pribadi (email dan nomor WA): simpan di tempat aman dan hapus bila tidak dipakai. File foto dan CV tidak ikut terunduh.</p>
      <button onClick={unduh} disabled={sibuk}>{sibuk ? 'Menyiapkan...' : 'Unduh cadangan (Excel)'}</button></div>}
    {tab === 'yayasan' && <><Filter /><p className="mu">{data.yayasan.length} yayasan</p>
      {data.yayasan.map(u => (
        <div key={u.id} className="card masuk">
          <b>{u.nama || '(belum isi nama)'}</b><div className="mu">{u.email}</div>
          <div className="mu">{u.jenis_lembaga || 'Jenis kosong'} - {[u.kabupaten, u.domisili].filter(Boolean).join(', ') || 'Daerah kosong'}</div>
          <div className="mu">{u.alamat || 'Alamat kosong'} - WA: {u.wa || 'kosong'} - daftar {tgl(u.created_at)}</div>
          <div style={{ margin: '6px 0' }}><span className="tag">{u.jumlah_lowongan} lowongan</span><span className="tag">{u.verif_status}</span>
            {aman(u.verif_dokumen) && <a href={aman(u.verif_dokumen)} target="_blank" rel="noopener noreferrer" className="tag" style={{ textDecoration: 'underline' }}>Lihat bukti</a>}</div>
          <div className="row">
            <button className="sec" onClick={() => aksi('admin_set_verif', { p_id: u.id, p_status: 'terverifikasi', p_catatan: '' }, () => muatData('yayasan'))}>Setujui</button>
            <button className="sec" onClick={() => { const c = prompt('Alasan belum disetujui?'); if (c !== null) aksi('admin_set_verif', { p_id: u.id, p_status: 'ditolak', p_catatan: c }, () => muatData('yayasan')); }}>Tolak</button></div>
        </div>))}</>}
    {tab === 'ustadz' && <><Filter /><p className="mu">{data.ustadz.length} ustadz</p>
      {data.ustadz.map(u => (
        <div key={u.id} className="card masuk">
          <b>{u.nama || '(belum isi nama)'}</b><div className="mu">{u.email}</div>
          <div className="mu">{[u.umur && `${u.umur} tahun`, [u.kabupaten, u.domisili].filter(Boolean).join(', ')].filter(Boolean).join(' - ') || 'Data kosong'} - WA: {u.wa || 'kosong'} - daftar {tgl(u.created_at)}</div>
          <div style={{ margin: '6px 0' }}><span className="tag">{u.lengkap ? 'Profil lengkap' : 'Profil belum lengkap'}</span>{u.verified && <span className="tag">Terverifikasi</span>}</div>
          <button className="sec" onClick={() => aksi('admin_verifikasi', { p_id: u.id, p_val: !u.verified }, () => muatData('ustadz'))}>{u.verified ? 'Cabut verifikasi' : 'Verifikasi'}</button>
        </div>))}</>}
    {tab === 'lowongan' && (jobs.length === 0 ? <p className="mu">Belum ada lowongan.</p> : jobs.map(j => {
      const tayang = j.aktif && new Date(j.expires_at) > new Date();
      return (
        <div key={j.id} className="card masuk">
          <b>{j.judul}</b><div className="mu">{j.yayasan} - {j.daerah} - WA: {j.wa}</div>
          <div style={{ margin: '6px 0' }}><span className="tag">{tayang ? 'Tayang' : 'Tidak tayang'}</span><span className="tag">{j.jumlah_pelamar} pelamar</span>{j.verified && <span className="tag">Yayasan terverifikasi</span>}</div>
          <div className="row">
            <Link href={`/job/${j.id}`}><button className="sec">Lihat</button></Link>
            <button className="sec" onClick={() => aksi('admin_set_lowongan', { p_id: j.id, p_aktif: !j.aktif }, muatJobs)}>{j.aktif ? 'Tutup' : 'Buka'}</button></div>
          <button className="sec" onClick={() => { if (confirm('Hapus lowongan ini permanen?')) aksi('admin_hapus_lowongan', { p_id: j.id }, muatJobs); }}>Hapus</button>
        </div>);
    }))}
    {tab === 'diterima' && <><p className="mu">{terima.length} data diterima atau mulai bekerja</p>
      {terima.map(t => (
        <div key={t.app_id} className="card masuk">
          <b>{t.ustadz}</b> diterima di <b>{t.yayasan}</b>
          <div className="mu">{t.judul} - {t.daerah} - {tgl(t.tgl)}</div>
          <div className="mu">{t.email} - WA: {t.wa || 'kosong'}</div>
          <span className="tag">{STATUS_LABEL[t.status]}</span>
        </div>))}</>}
    {tab === 'infaq' && <>
      <div className="grid-stat">
        <div className="card masuk"><div className="mu">Diterima bulan ini</div><h2 style={{ margin: 0 }}>Rp<Angka nilai={statistik?.infaq_bulan || 0} /></h2></div>
        <div className="card masuk"><div className="mu">Diterima total</div><h2 style={{ margin: 0 }}>Rp<Angka nilai={infaq[0]?.total_diterima || 0} /></h2></div></div>
      <div className="card"><b>Rekening / info infaq</b>
        <p className="mu" style={{ margin: '4px 0' }}>Teks ini tampil di halaman Infaq. Gambar QRIS dipasang lewat file public/qris.png di GitHub.</p>
        <textarea rows={2} placeholder="Contoh: BSI 1234567890 a.n. Nama Pengelola" value={rek} onChange={e => setRek(e.target.value)} />
        <button onClick={() => aksi('admin_set_pengaturan', { p_kunci: 'infaq_rekening', p_nilai: rek }, () => alert('Tersimpan'))}>Simpan</button></div>
      <div className="card"><b>Ajakan infaq saat melamar, menghubungi, atau menerima</b>
        <select value={ajakAktif} onChange={e => setAjakAktif(e.target.value)} style={{ marginTop: 8 }}><option value="true">Aktif</option><option value="false">Nonaktif</option></select>
        <input type="number" min="1" max="365" placeholder="Jeda setelah ditutup (hari)" value={jeda} onChange={e => setJeda(e.target.value)} />
        <button onClick={async () => { await aksi('admin_set_pengaturan', { p_kunci: 'infaq_ajak_aktif', p_nilai: ajakAktif }, () => {}); aksi('admin_set_pengaturan', { p_kunci: 'infaq_jeda_hari', p_nilai: String(jeda) }, () => alert('Tersimpan')); }}>Simpan</button></div>
      {infaq.length === 0 && <p className="mu">Belum ada catatan infaq.</p>}
      {infaq.map(i => (
        <div key={i.id} className="card masuk"><b>{rupiah(i.nominal)}</b> - {i.nama || 'Tanpa nama'}
          <div className="mu">{i.email} - {tgl(i.created_at)}{i.catatan ? ` - ${i.catatan}` : ''}</div>
          <div style={{ margin: '6px 0' }}><span className="tag">{i.status}</span></div>
          {i.status === 'menunggu' && <div className="row">
            <button className="sec" onClick={() => aksi('admin_set_infaq', { p_id: i.id, p_status: 'diterima' }, muatInfaq)}>Sudah diterima</button>
            <button className="sec" onClick={() => aksi('admin_set_infaq', { p_id: i.id, p_status: 'ditolak' }, muatInfaq)}>Tidak ditemukan</button></div>}
        </div>))}</>}
    {tab === 'statistik' && (!statistik ? <div className="card skel" /> : <>
      {[
        ['Ustadz', [['Mendaftar', statistik.ustadz.total], ['7 hari terakhir', statistik.ustadz.minggu], ['30 hari terakhir', statistik.ustadz.bulan], ['Profil lengkap', statistik.ustadz.lengkap], ['Menikah', statistik.ustadz.menikah], ['Belum menikah', statistik.ustadz.belum_menikah]]],
        ['Lembaga', [['Mendaftar', statistik.lembaga.total], ['7 hari terakhir', statistik.lembaga.minggu], ['30 hari terakhir', statistik.lembaga.bulan], ['Terverifikasi', statistik.lembaga.terverifikasi], ['Punya lowongan tayang', statistik.lembaga.punya_lowongan]]],
        ['Lowongan', [['Seluruhnya', statistik.lowongan.total], ['Tayang', statistik.lowongan.tayang], ['Sudah tutup', statistik.lowongan.tutup], ['Ketemu (ada yang diterima)', statistik.lowongan.ketemu]]],
        ['Lamaran dan penempatan', [['Total lamaran', statistik.lamaran.total], ['Diterima atau mulai bekerja', statistik.lamaran.diterima], ['Terkonfirmasi dua pihak', statistik.lamaran.terkonfirmasi], ['Tidak dilanjutkan', statistik.lamaran.ditolak]]],
      ].map(([judul, kartu]) => (<div key={judul}><h3>{judul}</h3>
        <div className="grid-stat">{kartu.map(([n, v]) => <div key={n} className="card masuk"><div className="mu">{n}</div><h2 style={{ margin: 0 }}><Angka nilai={v} /></h2></div>)}</div></div>))}
      <h3>Tren 6 bulan terakhir</h3>
      {(() => {
        const maks = Math.max(1, ...statistik.bulanan.flatMap(b => [b.ustadz, b.lembaga, b.ketemu]));
        return statistik.bulanan.map(b => (
          <div key={b.bulan} className="card tren"><b>{new Date(b.bulan + '-01').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</b>
            {[['Ustadz', b.ustadz], ['Lembaga', b.lembaga], ['Ketemu', b.ketemu]].map(([n, v]) => (
              <div key={n} className="tren-baris"><span>{n}</span><div className="progres"><span style={{ width: `${(v / maks) * 100}%` }} /></div><b>{v}</b></div>))}
          </div>));
      })()}</>)}
    {tab === 'kategori' && <>
      <div className="card"><b>Tambah kategori lowongan</b>
        <input placeholder="Nama kategori baru" value={katBaru} onChange={e => setKatBaru(e.target.value)} style={{ marginTop: 8 }} />
        <button onClick={() => aksi('admin_tambah_kategori', { p_nama: katBaru }, () => { setKatBaru(''); muatKat(); })}>Tambah</button></div>
      <p className="mu">Kategori yang dinonaktifkan tidak muncul di pilihan baru, tetapi lowongan lama tetap aman.</p>
      {kats.map(k => (
        <div key={k.nama} className="card masuk" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div><b>{k.nama}</b><div className="mu">{k.jumlah_lowongan} lowongan{k.aktif ? '' : ' - nonaktif'}</div></div>
          <button className="sec" style={{ width: 'auto', margin: 0 }} onClick={() => aksi('admin_set_kategori', { p_nama: k.nama, p_aktif: !k.aktif }, muatKat)}>{k.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button>
        </div>))}</>}
    {tab === 'kesalahan' && <>
      <p className="mu">Kesalahan yang dialami pengguna di browser mereka, dikelompokkan per pesan dan halaman.</p>
      {errs.length === 0 && <p className="mu">Belum ada kesalahan tercatat. Alhamdulillah.</p>}
      {errs.map(e => (
        <div key={e.id} className="card masuk"><b>{e.pesan}</b>
          <div className="mu">{e.halaman} - {e.jumlah}x - terakhir {new Date(e.terakhir).toLocaleString('id-ID')}</div>
          {e.detail && <details><summary className="mu">Detail teknis</summary><pre style={{ whiteSpace: 'pre-wrap', fontSize: 12 }}>{e.detail}</pre></details>}
        </div>))}
      {errs.length > 0 && <button className="sec" onClick={() => { if (confirm('Hapus semua catatan kesalahan?')) aksi('admin_bersihkan_error', {}, muatErr); }}>Bersihkan semua</button>}</>}
    {tab === 'laporan' && (laporan.length === 0 ? <p className="mu">Belum ada laporan.</p> : laporan.map(l => (
      <div key={l.id} className="card masuk">
        <b>{l.judul}</b><div className="mu">{l.alasan} - {tgl(l.created_at)}</div>
        {l.detail && <p style={{ margin: '6px 0 0' }}>{l.detail}</p>}
        <div style={{ margin: '6px 0' }}><span className="tag">{l.status}</span></div>
        <div className="row">
          <Link href={`/job/${l.job_id}`}><button className="sec">Lihat lowongan</button></Link>
          {l.status === 'baru' && <button className="sec" onClick={() => aksi('admin_selesai_laporan', { p_id: l.id }, muatLaporan)}>Tandai selesai</button>}</div>
        <button className="sec" onClick={() => aksi('admin_set_lowongan', { p_id: l.job_id, p_aktif: false }, () => { muatJobs(); muatLaporan(); })}>Tutup lowongan ini</button>
      </div>)))}
  </>);
}

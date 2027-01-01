'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import * as XLSX from 'xlsx';

const KEY = 'muslimjob_operasional_v1';
const TARGET_DEFAULT = { prospek: 100, kontak: 30, respon: 10, daftar: 10, terverifikasi: 5, lowongan: 5 };
const STATUS = ['Belum dihubungi', 'Sudah dihubungi', 'Merespons', 'Tertarik', 'Sudah mendaftar', 'Terverifikasi', 'Tidak berminat'];
const USTAD_STATUS = ['Belum dihubungi', 'Sudah dihubungi', 'Merespons', 'Bersedia membagikan', 'Sudah mendaftar', 'Terverifikasi', 'Tidak merespons'];
const USTAD_PROFESI = ['Ustaz', 'Ustazah', 'Guru Al-Qur’an', 'Guru tahfidz', 'Pengajar diniyah', 'Guru PAI', 'Musyrif', 'Musyrifah', 'Imam', 'Muadzin', 'Lainnya'];
const JENIS = ['Masjid', 'Pesantren', 'Sekolah Islam', 'Yayasan', 'Organisasi', 'Perusahaan Muslim', 'Lainnya'];
const today = () => new Date().toISOString().slice(0, 10);
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const empty = () => ({ institutions: [], ustadz: [], tasks: [], targets: TARGET_DEFAULT });

function readLocal() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw);
    return { ...empty(), ...parsed, institutions: parsed.institutions || [], ustadz: parsed.ustadz || [], tasks: parsed.tasks || [], targets: { ...TARGET_DEFAULT, ...(parsed.targets || {}) } };
  } catch { return empty(); }
}

function downloadJson(data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `muslim-job-operasional-${today()}.json`; a.click();
  URL.revokeObjectURL(url);
}

function downloadExcel(data) {
  const wb = XLSX.utils.book_new();
  const institutions = (data.institutions || []).map((x, i) => ({
    'No': i + 1,
    'Nama Lembaga': x.name || '',
    'Jenis Lembaga': x.type || '',
    'Kota / Kabupaten': x.city || '',
    'Kontak / Akun Tujuan': x.contact || '',
    'Saluran Kontak': x.channel || '',
    'Tautan Sumber': x.source || '',
    'Status': x.status || '',
    'Tanggal Tindak Lanjut': x.followup || '',
    'Lowongan Terpublikasi': x.vacancyPublished ? 'Ya' : 'Belum',
    'Catatan': x.note || '',
    'Tanggal Dicatat': x.createdAt ? new Date(x.createdAt).toLocaleString('id-ID') : '',
    'Terakhir Diperbarui': x.updatedAt ? new Date(x.updatedAt).toLocaleString('id-ID') : '',
  }));
  const tasks = (data.tasks || []).map((x, i) => ({
    'No': i + 1,
    'Nama Tugas': x.title || '',
    'Kategori': x.category || '',
    'Tanggal Jatuh Tempo': x.due || '',
    'Status': x.done ? 'Selesai' : 'Belum selesai',
    'Catatan': x.note || '',
    'Tanggal Dibuat': x.createdAt ? new Date(x.createdAt).toLocaleString('id-ID') : '',
  }));
  const ustadz = (data.ustadz || []).map((x, i) => ({
    'No': i + 1, 'Nama komunitas / akun': x.name || '', 'Jenis komunitas': x.type || '',
    'Provinsi / wilayah': x.city || '', 'Akun Instagram / kontak admin': x.contact || '',
    'Saluran': x.channel || '', 'Tautan akun': x.source || '', 'Status': x.status || '',
    'Tanggal tindak lanjut': x.followup || '', 'Perkiraan jangkauan anggota': x.reach || '', 'Catatan': x.note || '',
  }));
  const targetLabels = [
    ['prospek', 'Lembaga potensial dicatat'],
    ['kontak', 'Lembaga dihubungi'],
    ['respon', 'Lembaga merespons'],
    ['daftar', 'Lembaga mendaftar'],
    ['terverifikasi', 'Lembaga terverifikasi'],
    ['lowongan', 'Lowongan berhasil tayang'],
  ];
  const actual = {
    prospek: data.institutions.filter(x => x.status !== 'Tidak berminat').length,
    kontak: data.institutions.filter(x => ['Sudah dihubungi','Merespons','Tertarik','Sudah mendaftar','Terverifikasi'].includes(x.status)).length,
    respon: data.institutions.filter(x => ['Merespons','Tertarik','Sudah mendaftar','Terverifikasi'].includes(x.status)).length,
    daftar: data.institutions.filter(x => ['Sudah mendaftar','Terverifikasi'].includes(x.status)).length,
    terverifikasi: data.institutions.filter(x => x.status === 'Terverifikasi').length,
    lowongan: data.institutions.filter(x => x.vacancyPublished).length,
  };
  const targets = targetLabels.map(([key, label]) => ({
    'Indikator': label,
    'Target': data.targets?.[key] ?? 0,
    'Realisasi': actual[key],
    'Pencapaian (%)': (data.targets?.[key] || 0) > 0 ? Math.min(100, Math.round(actual[key] / data.targets[key] * 100)) : 0,
  }));
  const summary = [
    { 'Ringkasan': 'Tanggal ekspor', 'Nilai': new Date().toLocaleString('id-ID') },
    { 'Ringkasan': 'Total lembaga tercatat', 'Nilai': data.institutions.length },
    { 'Ringkasan': 'Total tugas', 'Nilai': data.tasks.length },
    { 'Ringkasan': 'Tugas selesai', 'Nilai': data.tasks.filter(x => x.done).length },
    { 'Ringkasan': 'Tugas belum selesai', 'Nilai': data.tasks.filter(x => !x.done).length },
    { 'Ringkasan': 'Catatan', 'Nilai': 'Ekspor dari Ruang Operasional; bukan data database utama Muslim Job.' },
  ];
  const addSheet = (name, rows, headers) => {
    const ws = XLSX.utils.json_to_sheet(rows, headers ? { header: headers } : {});
    ws['!cols'] = Object.keys(rows[0] || {}).map(k => ({ wch: Math.min(42, Math.max(14, k.length + 4)) }));
    XLSX.utils.book_append_sheet(wb, ws, name);
  };
  addSheet('Ringkasan', summary);
  addSheet('Database Komunitas Ustaz', ustadz, ['No','Nama komunitas / akun','Jenis komunitas','Provinsi / wilayah','Akun Instagram / kontak admin','Saluran','Tautan akun','Status','Tanggal tindak lanjut','Perkiraan jangkauan anggota','Catatan']);
  addSheet('Database Lembaga', institutions, ['No','Nama Lembaga','Jenis Lembaga','Kota / Kabupaten','Kontak / Akun Tujuan','Saluran Kontak','Tautan Sumber','Status','Tanggal Tindak Lanjut','Lowongan Terpublikasi','Catatan','Tanggal Dicatat','Terakhir Diperbarui']);
  addSheet('Tugas', tasks, ['No','Nama Tugas','Kategori','Tanggal Jatuh Tempo','Status','Catatan','Tanggal Dibuat']);
  addSheet('Target 30 Hari', targets, ['Indikator','Target','Realisasi','Pencapaian (%)']);
  XLSX.writeFile(wb, `Muslim-Job-Ruang-Operasional-${today()}.xlsx`);
}

export default function RuangOperasional() {
  const [data, setData] = useState(empty);
  const [ready, setReady] = useState(false);
  const [authorized, setAuthorized] = useState(null);
  const router = useRouter();
  const [tab, setTab] = useState('ringkasan');
  const [section, setSection] = useState(null);
  const [showUstadzForm, setShowUstadzForm] = useState(false);
  const [ustadzForm, setUstadzForm] = useState({ name: '', type: 'Komunitas ustaz', city: '', contact: '', channel: 'Instagram', source: '', status: USTAD_STATUS[0], followup: '', reach: '', note: '' });
  const [showForm, setShowForm] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [filter, setFilter] = useState('Semua');
  const [search, setSearch] = useState('');
  const [institution, setInstitution] = useState({ name: '', type: 'Pesantren', city: '', contact: '', channel: 'Instagram', source: '', status: STATUS[0], followup: '', note: '' });
  const [task, setTask] = useState({ title: '', due: today(), category: 'Pendataan', note: '' });
  const [targetEdit, setTargetEdit] = useState(false);
  const [targetsDraft, setTargetsDraft] = useState(TARGET_DEFAULT);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let aktif = true;
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.push('/login'); return; }
      const { data: adminData, error } = await supabase.rpc('admin_ringkas');
      if (!aktif) return;
      const isAdmin = !error && Array.isArray(adminData) && adminData.length > 0;
      setAuthorized(isAdmin);
      if (isAdmin) { setData(readLocal()); setReady(true); }
    })();
    return () => { aktif = false; };
  }, [router]);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(data)); }
    catch { setNotice('Penyimpanan browser penuh. Ekspor cadangan lalu hapus data yang tidak diperlukan.'); }
  }, [data, ready]);

  const updateInstitution = (id, patch) => setData(d => ({ ...d, institutions: d.institutions.map(x => x.id === id ? { ...x, ...patch, updatedAt: new Date().toISOString() } : x) }));
  const addInstitution = e => {
    e.preventDefault();
    if (!institution.name.trim()) return;
    setData(d => ({ ...d, institutions: [{ ...institution, id: uid(), createdAt: new Date().toISOString() }, ...d.institutions] }));
    setInstitution({ name: '', type: 'Pesantren', city: '', contact: '', channel: 'Instagram', source: '', status: STATUS[0], followup: '', note: '' });
    setShowForm(false); setNotice('Lembaga ditambahkan ke pendataan lokal.');
  };
  const addUstadz = e => {
    e.preventDefault();
    if (!ustadzForm.name.trim()) return;
    setData(d => ({ ...d, ustadz: [{ ...ustadzForm, id: uid(), createdAt: new Date().toISOString() }, ...(d.ustadz || [])] }));
    setUstadzForm({ name: '', type: 'Komunitas ustaz', city: '', contact: '', channel: 'Instagram', source: '', status: USTAD_STATUS[0], followup: '', reach: '', note: '' });
    setShowUstadzForm(false); setNotice('Komunitas / akun calon mitra rekrutmen ustaz berhasil dicatat.');
  };
  const updateUstadz = (id, patch) => setData(d => ({ ...d, ustadz: (d.ustadz || []).map(x => x.id === id ? { ...x, ...patch, updatedAt: new Date().toISOString() } : x) }));
  const ustadzCounts = {
    prospek: (data.ustadz || []).filter(x => x.status !== 'Tidak merespons').length,
    kontak: (data.ustadz || []).filter(x => USTAD_STATUS.indexOf(x.status) >= 1 && x.status !== 'Tidak merespons').length,
    respon: (data.ustadz || []).filter(x => ['Merespons','Bersedia membagikan','Sudah mendaftar','Terverifikasi'].includes(x.status)).length,
    daftar: (data.ustadz || []).filter(x => ['Sudah mendaftar','Terverifikasi','Terverifikasi'].includes(x.status)).length,
  };
  const addTask = e => {
    e.preventDefault();
    if (!task.title.trim()) return;
    setData(d => ({ ...d, tasks: [{ ...task, id: uid(), done: false, createdAt: new Date().toISOString() }, ...d.tasks] }));
    setTask({ title: '', due: today(), category: 'Pendataan', note: '' }); setShowTaskForm(false);
  };
  const counts = useMemo(() => ({
    prospek: data.institutions.filter(x => x.status !== 'Tidak berminat').length,
    kontak: data.institutions.filter(x => ['Sudah dihubungi', 'Merespons', 'Tertarik', 'Sudah mendaftar', 'Terverifikasi'].includes(x.status)).length,
    respon: data.institutions.filter(x => ['Merespons', 'Tertarik', 'Sudah mendaftar', 'Terverifikasi'].includes(x.status)).length,
    daftar: data.institutions.filter(x => ['Sudah mendaftar', 'Terverifikasi'].includes(x.status)).length,
    terverifikasi: data.institutions.filter(x => x.status === 'Terverifikasi').length,
    lowongan: data.institutions.filter(x => x.vacancyPublished).length,
  }), [data.institutions]);
  const filtered = data.institutions.filter(x => (filter === 'Semua' || x.status === filter) && `${x.name} ${x.city} ${x.type} ${x.contact}`.toLowerCase().includes(search.toLowerCase()));
  const completedTasks = data.tasks.filter(x => x.done).length;
  const dueTasks = data.tasks.filter(x => !x.done && x.due && x.due <= today()).length;
  const progress = (key) => Math.min(100, Math.round((counts[key] / Math.max(1, data.targets[key])) * 100));
  const saveTargets = () => { setData(d => ({ ...d, targets: targetsDraft })); setTargetEdit(false); };
  const importBackup = async e => {
    const file = e.target.files?.[0]; if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!Array.isArray(parsed.institutions) || !Array.isArray(parsed.tasks)) throw new Error('Format cadangan tidak sesuai.');
      setData({ ...empty(), ...parsed, targets: { ...TARGET_DEFAULT, ...(parsed.targets || {}) } }); setNotice('Cadangan berhasil dipulihkan.');
    } catch (err) { setNotice(err.message || 'File tidak dapat dibaca.'); }
    e.target.value = '';
  };

  if (authorized === false) return <p className="mu">Ruang operasional ini khusus admin Muslim Job.</p>;
  if (!ready) return <div className="card skel" style={{ height: 180 }} />;
  return <div className="halaman op-page">
    <div className="op-head">
      <div className="op-kicker"><span /> RUANG KERJA INTERNAL</div>
      <h1>Ikhtiar membangun jaringan lembaga.</h1>
      <p>Catat calon mitra, pantau komunikasi, dan jaga target harian Muslim Job dalam satu tempat.</p>
      <div className="op-head-note">بِسْمِ اللَّهِ · Sedikit demi sedikit, insyaAllah menjadi manfaat.</div>
    </div>

    <div className="op-local-warning"><span>ⓘ</span><div><b>Catatan pribadi di perangkat ini</b><br />Data halaman ini disimpan di browser perangkat ini saja. Tidak masuk ke database Muslim Job, tidak mengubah akun atau lowongan, dan tidak otomatis tersinkron ke perangkat lain.</div></div>
    {notice && <div className="op-notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Tutup">×</button></div>}

    {!section && <div className="op-section-title"><div><span className="op-eyebrow">PILIH RUANG KERJA</span><h2>Kelola dua jalur operasional</h2></div></div>}
    {!section && <div className="op-two-cards">
      <button className="op-card op-mini-card" style={{textAlign:'left',cursor:'pointer',border:'1px solid #d8e4dc'}} onClick={() => {setSection('lembaga');setTab('ringkasan');}}>
        <span className="op-eyebrow">RUANG 01</span><b style={{fontSize:22}}>Lembaga</b><span>Database pondok, sekolah, yayasan, masjid, pendekatan dan target pendaftaran lembaga.</span><strong>Buka ruang lembaga →</strong>
      </button>
      <button className="op-card op-mini-card" style={{textAlign:'left',cursor:'pointer',border:'1px solid #d8e4dc'}} onClick={() => {setSection('ustadz');setTab('ringkasan');}}>
        <span className="op-eyebrow">RUANG 02</span><b style={{fontSize:22}}>Ustaz & Komunitas</b><span>Database akun Instagram pondok, komunitas ustaz, grup guru Al-Qur’an dan admin komunitas untuk diminta membagikan informasi.</span><strong>Buka ruang rekrutmen ustaz →</strong>
      </button>
    </div>}

    {section === 'lembaga' && <>
      <button className="op-secondary" onClick={() => setSection(null)}>← Kembali ke pilihan ruang</button>
      <div className="op-tabs">{[['ringkasan','Ringkasan'],['lembaga','Database lembaga'],['tugas','Tugas'],['target','Target']].map(([k, label]) => <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{label}</button>)}</div>
      {tab === 'ringkasan' && <>
      <div className="op-section-title"><div><span className="op-eyebrow">DASHBOARD</span><h2>Progres pendataan</h2></div><span className="op-date">{new Date().toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}</span></div>
      <div className="op-stat-grid">
        <div className="op-stat"><span>Total prospek</span><b>{counts.prospek}</b><small>Target {data.targets.prospek} lembaga</small></div>
        <div className="op-stat"><span>Sudah dihubungi</span><b>{counts.kontak}</b><small>Target {data.targets.kontak} lembaga</small></div>
        <div className="op-stat"><span>Merespons / tertarik</span><b>{counts.respon}</b><small>Target {data.targets.respon} respons</small></div>
        <div className="op-stat"><span>Sudah mendaftar</span><b>{counts.daftar}</b><small>Target {data.targets.daftar} mitra</small></div>
      </div>
      <div className="op-card">
        <div className="op-card-heading"><div><span className="op-eyebrow">PERJALANAN MITRA</span><h3>Corong pendekatan lembaga</h3></div><span className="op-mosque">☾</span></div>
        {[['Prospek tercatat',counts.prospek,'prospek'],['Sudah dihubungi',counts.kontak,'kontak'],['Merespons / tertarik',counts.respon,'respon'],['Sudah mendaftar',counts.daftar,'daftar'],['Terverifikasi',counts.terverifikasi,'terverifikasi'],['Lowongan terpublikasi',counts.lowongan,'lowongan']].map(([label,value,key]) => <div className="op-progress-row" key={key}><div><span>{label}</span><b>{value} / {data.targets[key]}</b></div><div className="op-progress"><i style={{width:`${progress(key)}%`}} /></div></div>)}
      </div>
      <div className="op-two-cards">
        <div className="op-card op-mini-card"><span className="op-eyebrow">TUGAS</span><b>{completedTasks} / {data.tasks.length}</b><span>Tugas selesai</span></div>
        <div className="op-card op-mini-card"><span className="op-eyebrow">PERLU PERHATIAN</span><b>{dueTasks}</b><span>Tugas jatuh tempo / terlambat</span></div>
      </div>
      <div className="op-card op-tip"><b>Fokus sederhana hari ini</b><p>Temukan 10 lembaga potensial, hubungi 5 lembaga secara personal, lalu catat hasil komunikasi dan jadwalkan tindak lanjut.</p><button onClick={() => {setTab('lembaga');setShowForm(true);}}>＋ Catat lembaga</button></div>
    </>}

    {tab === 'lembaga' && <>
      <div className="op-section-title"><div><span className="op-eyebrow">DATABASE PROSPEK</span><h2>Daftar lembaga</h2></div><button className="op-primary" onClick={() => setShowForm(v => !v)}>＋ Tambah</button></div>
      <div className="op-filter"><input placeholder="Cari nama, kota, jenis lembaga..." value={search} onChange={e=>setSearch(e.target.value)} /><select value={filter} onChange={e=>setFilter(e.target.value)}><option>Semua</option>{STATUS.map(s=><option key={s}>{s}</option>)}</select></div>
      {showForm && <form className="op-form op-card" onSubmit={addInstitution}>
        <h3>Catat calon lembaga</h3>
        <label>Nama lembaga *<input required value={institution.name} onChange={e=>setInstitution({...institution,name:e.target.value})} placeholder="Contoh: Pesantren Al-Hikmah" /></label>
        <div className="op-form-grid">
          <label>Jenis lembaga<select value={institution.type} onChange={e=>setInstitution({...institution,type:e.target.value})}>{JENIS.map(x=><option key={x}>{x}</option>)}</select></label>
          <label>Kota / kabupaten<input value={institution.city} onChange={e=>setInstitution({...institution,city:e.target.value})} placeholder="Kota, provinsi" /></label>
          <label>Kontak / akun tujuan<input value={institution.contact} onChange={e=>setInstitution({...institution,contact:e.target.value})} placeholder="@instagram / nama kontak" /></label>
          <label>Saluran kontak<select value={institution.channel} onChange={e=>setInstitution({...institution,channel:e.target.value})}><option>Instagram</option><option>WhatsApp</option><option>Email</option><option>Facebook</option><option>Website</option><option>Lainnya</option></select></label>
          <label>Tautan sumber<input value={institution.source} onChange={e=>setInstitution({...institution,source:e.target.value})} placeholder="URL posting / website" /></label>
          <label>Status<select value={institution.status} onChange={e=>setInstitution({...institution,status:e.target.value})}>{STATUS.map(x=><option key={x}>{x}</option>)}</select></label>
          <label>Tanggal tindak lanjut<input type="date" value={institution.followup} onChange={e=>setInstitution({...institution,followup:e.target.value})} /></label>
        </div>
        <label>Catatan<textarea rows="2" value={institution.note} onChange={e=>setInstitution({...institution,note:e.target.value})} placeholder="Kebutuhan posisi, hasil komunikasi, dll." /></label>
        <div className="op-actions"><button type="button" className="op-secondary" onClick={()=>setShowForm(false)}>Batal</button><button className="op-primary">Simpan lembaga</button></div>
      </form>}
      <p className="op-muted">{filtered.length} dari {data.institutions.length} lembaga tercatat</p>
      {filtered.length === 0 ? <div className="op-empty"><span>☾</span><b>Belum ada data lembaga</b><p>Mulai dari satu lembaga yang ingin Anda ajak bergabung.</p><button onClick={()=>setShowForm(true)}>＋ Tambah lembaga pertama</button></div> : filtered.map(x=><article className="op-institution op-card" key={x.id}>
        <div className="op-institution-top"><div><b>{x.name}</b><span>{x.type}{x.city ? ` · ${x.city}` : ''}</span></div><button className="op-delete" aria-label={`Hapus ${x.name}`} onClick={()=>{if(confirm(`Hapus catatan ${x.name}?`))setData(d=>({...d,institutions:d.institutions.filter(y=>y.id!==x.id)}));}}>×</button></div>
        <div className="op-meta">{x.channel}{x.contact ? ` · ${x.contact}` : ''}</div>
        {x.source && /^https?:\/\//i.test(x.source) && <a className="op-source" href={x.source} target="_blank" rel="noopener noreferrer">Buka sumber ↗</a>}
        <div className="op-institution-bottom"><select aria-label={`Status ${x.name}`} value={x.status} onChange={e=>updateInstitution(x.id,{status:e.target.value})}>{STATUS.map(s=><option key={s}>{s}</option>)}</select><label className="op-follow">Tindak lanjut<input type="date" value={x.followup || ''} onChange={e=>updateInstitution(x.id,{followup:e.target.value})}/></label></div>
        {x.note && <p className="op-note">{x.note}</p>}
        <div className="op-inline-actions"><button onClick={()=>updateInstitution(x.id,{vacancyPublished:!x.vacancyPublished})} className={x.vacancyPublished?'op-marked':''}>{x.vacancyPublished?'✓ Lowongan terpublikasi':'＋ Tandai lowongan tayang'}</button></div>
      </article>)}
    </>}

    {tab === 'tugas' && <>
      <div className="op-section-title"><div><span className="op-eyebrow">RENCANA KERJA</span><h2>Tugas dan tindak lanjut</h2></div><button className="op-primary" onClick={()=>setShowTaskForm(v=>!v)}>＋ Tambah tugas</button></div>
      {showTaskForm && <form className="op-form op-card" onSubmit={addTask}><h3>Tugas baru</h3><label>Nama tugas *<input required value={task.title} onChange={e=>setTask({...task,title:e.target.value})} placeholder="Contoh: Hubungi 5 pesantren" /></label><div className="op-form-grid"><label>Tanggal<input type="date" value={task.due} onChange={e=>setTask({...task,due:e.target.value})}/></label><label>Kategori<select value={task.category} onChange={e=>setTask({...task,category:e.target.value})}><option>Pendataan</option><option>Kontak lembaga</option><option>Konten promosi</option><option>Evaluasi</option><option>Lainnya</option></select></label></div><label>Catatan<input value={task.note} onChange={e=>setTask({...task,note:e.target.value})} placeholder="Opsional" /></label><div className="op-actions"><button type="button" className="op-secondary" onClick={()=>setShowTaskForm(false)}>Batal</button><button className="op-primary">Simpan tugas</button></div></form>}
      {data.tasks.length === 0 ? <div className="op-empty"><span>✦</span><b>Belum ada tugas</b><p>Tambahkan tugas kecil agar progres tetap terarah.</p><button onClick={()=>setShowTaskForm(true)}>＋ Buat tugas</button></div> : data.tasks.map(t=><div className={`op-task op-card${t.done?' done':''}`} key={t.id}><label className="op-task-check"><input type="checkbox" checked={t.done} onChange={e=>setData(d=>({...d,tasks:d.tasks.map(z=>z.id===t.id?{...z,done:e.target.checked}:z)}))}/><span><b>{t.title}</b><small>{t.category} · {t.due ? new Date(`${t.due}T00:00:00`).toLocaleDateString('id-ID') : 'Tanpa tanggal'}</small>{t.note && <em>{t.note}</em>}</span></label><button className="op-delete" onClick={()=>{if(confirm('Hapus tugas ini?'))setData(d=>({...d,tasks:d.tasks.filter(z=>z.id!==t.id)}));}}>×</button></div>)}
    </>}

    {tab === 'target' && <>
      <div className="op-section-title"><div><span className="op-eyebrow">TARGET OPERASIONAL</span><h2>Target 30 hari pertama</h2></div><button className="op-primary" onClick={()=>{setTargetsDraft(data.targets);setTargetEdit(v=>!v);}}>{targetEdit?'Tutup':'Ubah target'}</button></div>
      <p className="op-muted">Target awal yang bisa Anda sesuaikan. Angka progres dihitung dari catatan lembaga di halaman ini.</p>
      <div className="op-card">{[['prospek','Lembaga potensial dicatat'],['kontak','Lembaga dihubungi'],['respon','Lembaga merespons'],['daftar','Lembaga mendaftar'],['terverifikasi','Lembaga terverifikasi'],['lowongan','Lowongan berhasil tayang']].map(([key,label])=><div className="op-target-row" key={key}><label>{label}{targetEdit?<input type="number" min="0" value={targetsDraft[key]} onChange={e=>setTargetsDraft(d=>({...d,[key]:Number(e.target.value)}))}/>:<b>{data.targets[key]}</b>}</label><div className="op-progress"><i style={{width:`${progress(key)}%`}}/></div><small>{counts[key]} tercapai · {progress(key)}%</small></div>)}{targetEdit && <button className="op-primary" onClick={saveTargets}>Simpan target</button>}</div>
      <div className="op-card"><span className="op-eyebrow">RITME HARIAN YANG DISARANKAN</span><div className="op-daily"><b>10</b><span>lembaga baru ditemukan</span><b>5</b><span>lembaga dihubungi</span><b>1–2</b><span>konten edukasi / promosi</span></div></div>
    </>}

    </>}

    {section === 'ustadz' && <>
      <button className="op-secondary" onClick={() => setSection(null)}>← Kembali ke pilihan ruang</button>
      <div className="op-tabs">{[['ringkasan','Ringkasan'],['lembaga','Database komunitas'],['tugas','Panduan DM'],['target','Target']].map(([k,label]) => <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{label}</button>)}</div>
      {tab === 'ringkasan' && <>
        <div className="op-section-title"><div><span className="op-eyebrow">REKRUTMEN KANDIDAT</span><h2>Jaringan komunitas ustaz</h2></div><span className="op-date">{new Date().toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}</span></div>
        <div className="op-stat-grid">
          <div className="op-stat"><span>Prospek akun / komunitas</span><b>{ustadzCounts.prospek}</b><small>Target 100 akun</small></div>
          <div className="op-stat"><span>Sudah dikirimi DM</span><b>{ustadzCounts.kontak}</b><small>Target 50 akun</small></div>
          <div className="op-stat"><span>Merespons / bersedia</span><b>{ustadzCounts.respon}</b><small>Target 20 respons</small></div>
          <div className="op-stat"><span>Sudah daftar / terverifikasi</span><b>{ustadzCounts.daftar}</b><small>Target 100 pendaftar kandidat</small></div>
        </div>
        <div className="op-card"><span className="op-eyebrow">ALUR PENDEKATAN</span><h3>Rekrutmen melalui akun komunitas</h3>{[['Prospek ditemukan',ustadzCounts.prospek,100],['DM Instagram dikirim',ustadzCounts.kontak,50],['Merespons / bersedia membagikan',ustadzCounts.respon,20],['Pendaftaran tercatat',ustadzCounts.daftar,100]].map(([label,value,target])=><div className="op-progress-row" key={label}><div><span>{label}</span><b>{value} / {target}</b></div><div className="op-progress"><i style={{width:`${Math.min(100,value/target*100)}%`}} /></div></div>)}</div>
        <div className="op-card op-tip"><b>Fokus pendekatan</b><p>Prioritaskan akun resmi pondok pesantren, komunitas ustaz, grup guru Al-Qur’an, pengajar tahfidz, dan jaringan alumni. DM ditujukan kepada admin akun atau pengelola komunitas, bukan menghubungi calon ustaz satu per satu.</p><button onClick={() => {setTab('lembaga');setShowUstadzForm(true);}}>＋ Catat akun komunitas</button></div>
      </>}
      {tab === 'lembaga' && <>
        <div className="op-section-title"><div><span className="op-eyebrow">DATABASE JARINGAN</span><h2>Akun pondok & komunitas ustaz</h2></div><button className="op-primary" onClick={() => setShowUstadzForm(v=>!v)}>＋ Tambah akun</button></div>
        {showUstadzForm && <form className="op-form op-card" onSubmit={addUstadz}><h3>Catat akun / komunitas</h3>
          <label>Nama pondok / komunitas / akun Instagram *<input required value={ustadzForm.name} onChange={e=>setUstadzForm({...ustadzForm,name:e.target.value})} placeholder="Contoh: @komunitas_guruquran" /></label>
          <div className="op-form-grid">
            <label>Jenis jaringan<select value={ustadzForm.type} onChange={e=>setUstadzForm({...ustadzForm,type:e.target.value})}>{['Pondok pesantren','Komunitas ustaz','Komunitas ustazah','Grup guru Al-Qur’an','Komunitas tahfidz','Alumni pesantren','Organisasi pendidik','Lainnya'].map(x=><option key={x}>{x}</option>)}</select></label>
            <label>Provinsi / wilayah<input value={ustadzForm.city} onChange={e=>setUstadzForm({...ustadzForm,city:e.target.value})} placeholder="Contoh: Sulawesi Selatan / Nasional" /></label>
            <label>Akun Instagram / kontak admin<input value={ustadzForm.contact} onChange={e=>setUstadzForm({...ustadzForm,contact:e.target.value})} placeholder="@namaakun" /></label>
            <label>Saluran kontak<select value={ustadzForm.channel} onChange={e=>setUstadzForm({...ustadzForm,channel:e.target.value})}><option>Instagram</option><option>Facebook</option><option>Website</option><option>Telegram</option><option>Lainnya</option></select></label>
            <label>Tautan akun / sumber<input value={ustadzForm.source} onChange={e=>setUstadzForm({...ustadzForm,source:e.target.value})} placeholder="https://instagram.com/..." /></label>
            <label>Perkiraan jangkauan anggota<input value={ustadzForm.reach} onChange={e=>setUstadzForm({...ustadzForm,reach:e.target.value})} placeholder="Mis. 500 anggota / 10 ribu followers" /></label>
            <label>Status<select value={ustadzForm.status} onChange={e=>setUstadzForm({...ustadzForm,status:e.target.value})}>{USTAD_STATUS.map(x=><option key={x}>{x}</option>)}</select></label>
            <label>Tanggal follow-up<input type="date" value={ustadzForm.followup} onChange={e=>setUstadzForm({...ustadzForm,followup:e.target.value})}/></label>
          </div><label>Catatan hasil DM / izin membagikan<textarea rows="2" value={ustadzForm.note} onChange={e=>setUstadzForm({...ustadzForm,note:e.target.value})} placeholder="Nama admin, respons, izin share poster, jadwal follow-up..." /></label>
          <div className="op-actions"><button type="button" className="op-secondary" onClick={()=>setShowUstadzForm(false)}>Batal</button><button className="op-primary">Simpan akun</button></div></form>}
        <p className="op-muted">{(data.ustadz||[]).length} akun / komunitas tercatat</p>
        {(data.ustadz||[]).length===0 ? <div className="op-empty"><span>☾</span><b>Belum ada akun komunitas</b><p>Mulai catat akun Instagram pondok dan komunitas yang akan dihubungi.</p><button onClick={()=>setShowUstadzForm(true)}>＋ Tambah akun pertama</button></div> : (data.ustadz||[]).map(x=><article className="op-institution op-card" key={x.id}><div className="op-institution-top"><div><b>{x.name}</b><span>{x.type}{x.city ? ` · ${x.city}` : ''}</span></div><button className="op-delete" aria-label={`Hapus ${x.name}`} onClick={()=>{if(confirm(`Hapus catatan ${x.name}?`))setData(d=>({...d,ustadz:(d.ustadz||[]).filter(y=>y.id!==x.id)}));}}>×</button></div><div className="op-meta">{x.channel}{x.contact ? ` · ${x.contact}` : ''}{x.reach ? ` · Jangkauan: ${x.reach}` : ''}</div>{x.source && /^https?:\/\//i.test(x.source) && <a className="op-source" href={x.source} target="_blank" rel="noopener noreferrer">Buka akun / sumber ↗</a>}<div className="op-institution-bottom"><select aria-label={`Status ${x.name}`} value={x.status} onChange={e=>updateUstadz(x.id,{status:e.target.value})}>{USTAD_STATUS.map(s=><option key={s}>{s}</option>)}</select><label className="op-follow">Tindak lanjut<input type="date" value={x.followup||''} onChange={e=>updateUstadz(x.id,{followup:e.target.value})}/></label></div>{x.note && <p className="op-note">{x.note}</p>}</article>)}
      </>}
      {tab === 'tugas' && <div className="op-card"><span className="op-eyebrow">PANDUAN KOMUNIKASI</span><h3>Alur DM Instagram</h3><ol><li>Catat akun resmi pondok / komunitas dan cek relevansinya.</li><li>Kirim DM perkenalan Muslim Job kepada admin akun.</li><li>Jika bersedia, kirim poster dan tautan pendaftaran untuk dibagikan.</li><li>Ubah status menjadi “Bersedia membagikan” dan catat hasilnya.</li><li>Follow-up satu kali secara sopan bila belum ada respons.</li></ol><p className="op-muted">Fokus pada admin komunitas dan akun institusi. Tidak perlu mengumpulkan nomor pribadi ustaz atau mengirim DM massal ke individu.</p></div>}
      {tab === 'target' && <div className="op-card"><span className="op-eyebrow">TARGET 30 HARI</span><h3>Target jaringan kandidat</h3>{[['Akun komunitas ditemukan',100,ustadzCounts.prospek],['DM kepada admin dikirim',50,ustadzCounts.kontak],['Admin merespons / bersedia',20,ustadzCounts.respon],['Pendaftaran melalui jaringan',100,ustadzCounts.daftar]].map(([label,target,value])=><div className="op-progress-row" key={label}><div><span>{label}</span><b>{value} / {target}</b></div><div className="op-progress"><i style={{width:`${Math.min(100,value/target*100)}%`}} /></div></div>)}</div>}
    </>}

    {section && <>
      <div className="op-footer-actions"><button className="op-primary" onClick={()=>downloadExcel(data)}>↓ Export Excel (.xlsx)</button><button className="op-secondary" onClick={()=>downloadJson(data)}>↓ Ekspor cadangan JSON</button><label className="op-import">↑ Impor cadangan JSON<input type="file" accept="application/json,.json" onChange={importBackup}/></label></div>
      <p className="op-footnote">Simpan cadangan secara berkala. Menghapus data browser atau berpindah perangkat dapat menghilangkan catatan yang belum diekspor.</p>
    </>}
  </div>;
}

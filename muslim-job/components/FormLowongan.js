'use client';
import { useState } from 'react';
import { DAERAH, KATEGORI, JENIS_KERJA } from '../lib/supabase';
export default function FormLowongan({ awal, label, onSubmit, edit }) {
  const [f, setF] = useState(awal); const [msg, setMsg] = useState('');
  const s = k => e => setF({ ...f, [k]: e.target.value });
  const kirim = async () => {
    const wa = f.wa.replace(/\D/g, '').replace(/^0/, '62');
    if (!f.judul.trim() || !wa) return setMsg('Judul dan nomor WA wajib diisi.');
    const err = await onSubmit({ ...f, wa });
    if (err) setMsg(err);
  };
  return (<>
    <input placeholder="Judul, contoh: Imam rawatib" value={f.judul} onChange={s('judul')} />
    <div className="row">
      <select value={f.kategori} onChange={s('kategori')}>{KATEGORI.map(x => <option key={x}>{x}</option>)}</select>
      <select value={f.jenis_kerja} onChange={s('jenis_kerja')}>{JENIS_KERJA.map(x => <option key={x}>{x}</option>)}</select></div>
    <div className="row">
      <select value={f.daerah} onChange={s('daerah')}>{DAERAH.map(x => <option key={x}>{x}</option>)}</select>
      <input placeholder="Kota / kabupaten" value={f.kota} onChange={s('kota')} /></div>
    <div className="row">
      <input type="number" min="1" placeholder="Jumlah dibutuhkan" value={f.jumlah} onChange={s('jumlah')} />
      <input placeholder="Gaji/honor, contoh: Rp3.000.000/bulan" value={f.gaji} onChange={s('gaji')} /></div>
    <textarea rows={3} placeholder="Tanggung jawab dan tugas" value={f.tanggung_jawab} onChange={s('tanggung_jawab')} />
    <textarea rows={3} placeholder="Persyaratan (pendidikan, pengalaman, kemampuan)" value={f.syarat} onChange={s('syarat')} />
    <textarea rows={2} placeholder="Fasilitas (tempat tinggal, makan, transport)" value={f.fasilitas} onChange={s('fasilitas')} />
    <label className="mu">Batas pendaftaran (boleh dikosongkan)</label>
    <input type="date" value={f.batas_daftar} onChange={s('batas_daftar')} />
    <label style={{ display: 'flex', gap: 8, alignItems: 'center', margin: '4px 0 8px' }}>
      <input type="checkbox" style={{ width: 'auto', margin: 0 }} checked={!!f.jarak_jauh} onChange={e => setF({ ...f, jarak_jauh: e.target.checked })} /> Bisa dikerjakan jarak jauh</label>
    <input placeholder="Nomor WhatsApp, contoh: 08123456789" value={f.wa} onChange={s('wa')} />
    {edit && <select value={f.aktif} onChange={s('aktif')}>
      <option value="ya">Tayang (diperpanjang 30 hari)</option>
      <option value="tidak">Tutup lowongan (sudah terisi)</option></select>}
    <button onClick={kirim}>{label}</button>
    {msg && <p className="err">{msg}</p>}
  </>);
}

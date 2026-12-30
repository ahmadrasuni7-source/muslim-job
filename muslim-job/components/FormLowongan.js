'use client';
import { useState } from 'react';
import UnggahPoster from './UnggahPoster';
import NomorLain from './NomorLain';
import useKategori from './useKategori';
import { DAERAH, KATEGORI, JENIS_KERJA, FASILITAS } from '../lib/supabase';
const rp = n => Number(n).toLocaleString('id-ID');
export default function FormLowongan({ awal, label, onSubmit, edit }) {
  const kategori = useKategori();
  const [f, setF] = useState(awal); const [msg, setMsg] = useState('');
  const s = k => e => setF({ ...f, [k]: e.target.value });
  const kirim = async () => {
    const wa = f.wa.replace(/\D/g, '').replace(/^0/, '62');
    if (!f.judul.trim() || !wa) return setMsg('Judul dan nomor WA wajib diisi.');
    const min = f.gaji_min === '' ? null : Number(f.gaji_min);
    const max = f.gaji_max === '' ? null : Number(f.gaji_max);
    if (min != null && max != null && max < min) return setMsg('Gaji maksimal tidak boleh lebih kecil dari gaji minimal.');
    let gaji = f.gaji.trim();
    if (!gaji && min != null) gaji = `Rp${rp(min)}${max != null && max !== min ? ' - Rp' + rp(max) : ''} per bulan`;
    const lain = (f.wa_lain || []).map(n => String(n).replace(/\D/g, '').replace(/^0/, '62')).filter(Boolean);
    const err = await onSubmit({ ...f, wa, wa_lain: lain, gaji });
    if (err) setMsg(err);
  };
  return (<>
    <input placeholder="Judul, contoh: Imam rawatib" value={f.judul} onChange={s('judul')} />
    <div className="row">
      <select value={f.kategori} onChange={s('kategori')}>{(kategori.includes(f.kategori) ? kategori : [f.kategori, ...kategori]).map(x => <option key={x}>{x}</option>)}</select>
      <select value={f.jenis_kerja} onChange={s('jenis_kerja')}>{JENIS_KERJA.map(x => <option key={x}>{x}</option>)}</select></div>
    <div className="row">
      <select value={f.daerah} onChange={s('daerah')}>{DAERAH.map(x => <option key={x}>{x}</option>)}</select>
      <input placeholder="Kota / kabupaten" value={f.kota} onChange={s('kota')} /></div>
    <input type="number" min="1" placeholder="Jumlah dibutuhkan" value={f.jumlah} onChange={s('jumlah')} />
    <label className="mu">Gaji / honor per bulan (Rp), dipakai untuk filter pencarian</label>
    <div className="row">
      <input type="number" min="0" placeholder="Minimal, contoh 3000000" value={f.gaji_min} onChange={s('gaji_min')} />
      <input type="number" min="0" placeholder="Maksimal (boleh kosong)" value={f.gaji_max} onChange={s('gaji_max')} /></div>
    <input placeholder="Keterangan gaji (opsional), contoh: + THR, naik berkala" value={f.gaji} onChange={s('gaji')} />
    <textarea rows={3} placeholder="Tanggung jawab dan tugas" value={f.tanggung_jawab} onChange={s('tanggung_jawab')} />
    <textarea rows={3} placeholder="Persyaratan (pendidikan, pengalaman, kemampuan)" value={f.syarat} onChange={s('syarat')} />
    <label className="mu">Fasilitas yang disediakan</label>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', margin: '4px 0 10px' }}>
      {FASILITAS.map(o => <label key={o} style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 14 }}>
        <input type="checkbox" style={{ width: 'auto', margin: 0 }} checked={f.fasilitas_tag.includes(o)}
          onChange={e => setF({ ...f, fasilitas_tag: e.target.checked ? [...f.fasilitas_tag, o] : f.fasilitas_tag.filter(x => x !== o) })} />{o}</label>)}
    </div>
    <textarea rows={2} placeholder="Keterangan fasilitas lain (opsional)" value={f.fasilitas} onChange={s('fasilitas')} />
    <label className="mu">Batas pendaftaran (boleh dikosongkan)</label>
    <input type="date" value={f.batas_daftar} onChange={s('batas_daftar')} />
    <label style={{ display: 'flex', gap: 8, alignItems: 'center', margin: '4px 0 8px' }}>
      <input type="checkbox" style={{ width: 'auto', margin: 0 }} checked={!!f.jarak_jauh} onChange={e => setF({ ...f, jarak_jauh: e.target.checked })} /> Bisa dikerjakan jarak jauh</label>
    <label className="mu">Poster lowongan (opsional, gambar dikecilkan otomatis)</label>
    <UnggahPoster path={f.poster_path} onChange={v => setF(prev => ({ ...prev, poster_path: v }))} />
    <input placeholder="Cara melamar lain (opsional): tautan formulir atau email" value={f.link_daftar} onChange={s('link_daftar')} />
    <input placeholder="Nomor WhatsApp utama, contoh: 08123456789" value={f.wa} onChange={s('wa')} />
    <NomorLain nilai={f.wa_lain || []} onChange={v => setF(prev => ({ ...prev, wa_lain: v }))} />
    {edit && <select value={f.aktif} onChange={s('aktif')}>
      <option value="ya">Tayang (diperpanjang 30 hari)</option>
      <option value="tidak">Tutup lowongan (sudah terisi)</option></select>}
    <button onClick={kirim}>{label}</button>
    {msg && <p className="err">{msg}</p>}
  </>);
}

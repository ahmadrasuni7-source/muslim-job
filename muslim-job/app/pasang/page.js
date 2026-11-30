'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, DAERAH, KATEGORI } from '../../lib/supabase';
export default function Pasang() {
  const router = useRouter();
  const [f, setF] = useState({ judul: '', kategori: KATEGORI[0], daerah: DAERAH[0], gaji: '', syarat: '', wa: '' });
  const [msg, setMsg] = useState('');
  const s = k => e => setF({ ...f, [k]: e.target.value });
  const kirim = async () => {
    const wa = f.wa.replace(/\D/g, '').replace(/^0/, '62');
    if (!f.judul || !wa) return setMsg('Judul dan nomor WA wajib diisi.');
    const { data, error } = await supabase.rpc('buat_lowongan', { p_judul: f.judul, p_kategori: f.kategori, p_daerah: f.daerah, p_gaji: f.gaji, p_syarat: f.syarat, p_wa: wa });
    if (error) return setMsg(error.message);
    router.push(`/job/${data}`);
  };
  return (<>
    <h2>Pasang lowongan (gratis)</h2>
    <input placeholder="Judul, contoh: Imam rawatib" value={f.judul} onChange={s('judul')} />
    <div className="row">
      <select value={f.kategori} onChange={s('kategori')}>{KATEGORI.map(x => <option key={x}>{x}</option>)}</select>
      <select value={f.daerah} onChange={s('daerah')}>{DAERAH.map(x => <option key={x}>{x}</option>)}</select></div>
    <input placeholder="Gaji, contoh: Rp3.000.000/bulan" value={f.gaji} onChange={s('gaji')} />
    <textarea rows={5} placeholder="Persyaratan dan fasilitas (satu per baris)" value={f.syarat} onChange={s('syarat')} />
    <input placeholder="Nomor WhatsApp, contoh: 08123456789" value={f.wa} onChange={s('wa')} />
    <button onClick={kirim}>Pasang lowongan</button>
    {msg && <p className="err">{msg}</p>}
  </>);
}

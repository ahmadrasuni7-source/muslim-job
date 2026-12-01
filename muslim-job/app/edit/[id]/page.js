'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase, DAERAH, KATEGORI } from '../../../lib/supabase';
export default function Edit() {
  const { id } = useParams(); const router = useRouter();
  const [f, setF] = useState(null); const [msg, setMsg] = useState('');
  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return router.push('/login');
      const { data, error } = await supabase.rpc('lowongan_saya');
      const j = (data || []).find(x => String(x.id) === String(id));
      if (!j) return setMsg(error?.message || 'Lowongan tidak ditemukan.');
      setF({ judul: j.judul, kategori: j.kategori, daerah: j.daerah, gaji: j.gaji || '', syarat: j.syarat || '', wa: j.wa || '', aktif: j.aktif ? 'ya' : 'tidak' });
    })();
  }, [id, router]);
  if (!f) return <p className={msg ? 'err' : 'mu'}>{msg || 'Memuat...'}</p>;
  const s = k => e => setF({ ...f, [k]: e.target.value });
  const simpan = async () => {
    const wa = f.wa.replace(/\D/g, '').replace(/^0/, '62');
    if (!f.judul || !wa) return setMsg('Judul dan nomor WA wajib diisi.');
    const { error } = await supabase.rpc('ubah_lowongan', { p_id: Number(id), p_judul: f.judul, p_kategori: f.kategori, p_daerah: f.daerah,
      p_gaji: f.gaji, p_syarat: f.syarat, p_wa: wa, p_aktif: f.aktif === 'ya' });
    if (error) return setMsg(error.message);
    router.push('/lowongan-saya');
  };
  return (<>
    <h2>Edit lowongan</h2>
    <input placeholder="Judul" value={f.judul} onChange={s('judul')} />
    <div className="row">
      <select value={f.kategori} onChange={s('kategori')}>{KATEGORI.map(x => <option key={x}>{x}</option>)}</select>
      <select value={f.daerah} onChange={s('daerah')}>{DAERAH.map(x => <option key={x}>{x}</option>)}</select></div>
    <input placeholder="Gaji" value={f.gaji} onChange={s('gaji')} />
    <textarea rows={5} placeholder="Persyaratan dan fasilitas" value={f.syarat} onChange={s('syarat')} />
    <input placeholder="Nomor WhatsApp" value={f.wa} onChange={s('wa')} />
    <select value={f.aktif} onChange={s('aktif')}>
      <option value="ya">Tayang (diperpanjang 30 hari)</option>
      <option value="tidak">Tutup lowongan (sudah terisi)</option></select>
    <button onClick={simpan}>Simpan perubahan</button>
    {msg && <p className="err">{msg}</p>}
  </>);
}

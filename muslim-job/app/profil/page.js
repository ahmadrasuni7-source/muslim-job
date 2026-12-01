'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, DAERAH } from '../../lib/supabase';
const KOSONG = { nama: '', pendidikan: '', pesantren: '', keahlian: '', hafalan: '', pengalaman: '', domisili: '', wa: '', bio: '', tampil: true };
export default function Profil() {
  const router = useRouter();
  const [role, setRole] = useState(null); const [f, setF] = useState(KOSONG); const [msg, setMsg] = useState('');
  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return router.push('/login');
      const { data, error } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
      if (error || !data) return setMsg('Profil tidak ditemukan: ' + (error?.message || 'kosong'));
      setRole(data.role);
      const x = { ...KOSONG }; Object.keys(x).forEach(k => { x[k] = data[k] ?? ''; }); setF(x);
    })();
  }, [router]);
  const s = k => e => setF({ ...f, [k]: e.target.value });
  const simpan = async () => {
    setMsg('');
    if (!f.nama.trim()) return setMsg('Nama wajib diisi.');
    const wa = f.wa.replace(/\D/g, '').replace(/^0/, '62');
    const { error } = await supabase.rpc('simpan_profil', {
      p_nama: f.nama, p_pendidikan: f.pendidikan, p_pesantren: f.pesantren, p_keahlian: f.keahlian,
      p_hafalan: f.hafalan === '' ? null : Number(f.hafalan), p_pengalaman: f.pengalaman,
      p_domisili: f.domisili, p_wa: wa, p_bio: f.bio });
    if (!error && role === 'ustadz') await supabase.rpc('atur_tampil', { p_tampil: !!f.tampil });
    setMsg(error ? error.message : 'Profil tersimpan.');
  };
  if (!role) return <p className={msg ? 'err' : 'mu'}>{msg || 'Memuat...'}</p>;
  const ustadz = role === 'ustadz';
  return (<>
    <h2>{ustadz ? 'Profil ustadz' : 'Profil yayasan / masjid'}</h2>
    <p className="mu">{ustadz ? 'Profil yang lengkap lebih dipercaya yayasan.' : 'Isi data lembaga Anda.'}</p>
    <input placeholder={ustadz ? 'Nama lengkap' : 'Nama yayasan atau masjid'} value={f.nama} onChange={s('nama')} />
    <select value={f.domisili} onChange={s('domisili')}><option value="">{ustadz ? 'Domisili (provinsi)' : 'Lokasi (provinsi)'}</option>{DAERAH.map(x => <option key={x}>{x}</option>)}</select>
    <input placeholder="Nomor WhatsApp, contoh: 08123456789" value={f.wa} onChange={s('wa')} />
    {ustadz && <>
      <input placeholder="Pendidikan terakhir, contoh: S1 PAI UIN Bandung" value={f.pendidikan} onChange={s('pendidikan')} />
      <input placeholder="Pesantren / sanad, contoh: Pondok Gontor" value={f.pesantren} onChange={s('pesantren')} />
      <textarea rows={3} placeholder="Keahlian, contoh: bahasa Arab, tahfiz, imam rawatib, khatib" value={f.keahlian} onChange={s('keahlian')} />
      <input type="number" min="0" max="30" placeholder="Hafalan Quran (juz)" value={f.hafalan} onChange={s('hafalan')} />
      <input placeholder="Pengalaman mengajar atau mengimami, contoh: 3 tahun" value={f.pengalaman} onChange={s('pengalaman')} /></>}
    <textarea rows={4} placeholder={ustadz ? 'Tentang saya (singkat)' : 'Tentang lembaga (singkat)'} value={f.bio} onChange={s('bio')} />
    {ustadz && <label style={{ display: 'flex', gap: 8, alignItems: 'center', margin: '4px 0 8px' }}><input type="checkbox" style={{ width: 'auto', margin: 0 }} checked={!!f.tampil} onChange={e => setF({ ...f, tampil: e.target.checked })} /> Tampilkan profil saya agar bisa ditemukan yayasan</label>}
    <button onClick={simpan}>Simpan profil</button>
    {msg && <p className={msg === 'Profil tersimpan.' ? 'mu' : 'err'}>{msg}</p>}
    <button className="sec" onClick={async () => { await supabase.auth.signOut(); router.push('/'); }}>Keluar</button>
  </>);
}

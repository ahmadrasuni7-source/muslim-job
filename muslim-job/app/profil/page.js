'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, SOSMED, DAERAH, KEMAMPUAN, JENJANG, TAHSIN, BAHASA_ARAB, JENIS_KERJA, JENIS_LEMBAGA, KETERSEDIAAN, hitungUmur, nomorWa } from '../../lib/supabase';
import UnggahBerkas from '../../components/UnggahBerkas';
import PilihWilayah from '../../components/PilihWilayah';
import NomorLain from '../../components/NomorLain';
import TombolMorph from '../../components/TombolMorph';
import KelengkapanProfil from '../../components/KelengkapanProfil';
import AkunData from '../../components/AkunData';
import PengaturanEmail from '../../components/PengaturanEmail';
const KOSONG = { nama: '', domisili: '', kabupaten: '', kecamatan: '', wa: '', wa_lain: [], bio: '', pendidikan: '', pesantren: '', keahlian: '', hafalan: '', pengalaman: '',
  jenjang: '', tahun_lulus: '', bahasa_arab: '', tahsin: '', kemampuan: [], pref_jenis: [], pref_lokasi: '', honor_harapan: '', ketersediaan: '', cv_url: '',
  jenis_lembaga: '', tahun_berdiri: '', alamat: '', maps_url: '', website: '', kontak_resmi: '', tgl_lahir: '', status_nikah: '', lembaga_asal: '', foto_path: '', cv_path: '', tampil: true,
  sosmed: { instagram: '', facebook: '', tiktok: '', youtube: '' } };
const STATUS_VERIF = { belum: 'Belum diajukan', diperiksa: 'Sedang diperiksa admin', terverifikasi: 'Terverifikasi', ditolak: 'Belum disetujui' };
const Centang = ({ opsi, nilai, onChange }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', margin: '4px 0 10px' }}>
    {opsi.map(o => <label key={o} style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 14 }}>
      <input type="checkbox" style={{ width: 'auto', margin: 0 }} checked={nilai.includes(o)} onChange={e => onChange(e.target.checked ? [...nilai, o] : nilai.filter(x => x !== o))} />{o}</label>)}
  </div>);
const Sel = ({ v, set, ph, opsi }) => <select value={v} onChange={e => set(e.target.value)}><option value="">{ph}</option>{opsi.map(x => <option key={x}>{x}</option>)}</select>;
export default function Profil() {
  const router = useRouter();
  const [role, setRole] = useState(null); const [f, setF] = useState(KOSONG); const [msg, setMsg] = useState(''); const [email, setEmail] = useState(''); const [st, setSt] = useState('diam');
  const [verif, setVerif] = useState('belum'); const [vcat, setVcat] = useState(''); const [dok, setDok] = useState(''); const [vmsg, setVmsg] = useState('');
  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return router.push('/login');
      setEmail(session.user.email || '');
      const { data, error } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
      if (error || !data) return setMsg('Profil tidak ditemukan: ' + (error?.message || 'kosong'));
      setRole(data.role); setVerif(data.verif_status || 'belum'); setVcat(data.verif_catatan || ''); setDok(data.verif_dokumen || '');
      const x = { ...KOSONG }; Object.keys(x).forEach(k => { x[k] = data[k] ?? KOSONG[k]; });
      x.sosmed = { ...KOSONG.sosmed, ...(data.sosmed || {}) }; x.wa_lain = data.wa_lain || []; setF(x);
    })();
  }, [router]);
  const set = k => v => setF(prev => ({ ...prev, [k]: v }));
  const s = k => e => setF({ ...f, [k]: e.target.value });
  const simpan = async () => {
    setMsg('');
    if (!f.nama.trim()) return setMsg('Nama wajib diisi.');
    setSt('proses');
    const payload = { ...f, wa: nomorWa(f.wa), wa_lain: f.wa_lain.map(nomorWa).filter(Boolean) };
    let error;
    try {
      ({ error } = await supabase.rpc('simpan_profil_lengkap', { p: payload }));
      if (!error) ({ error } = await supabase.rpc('simpan_profil_tambahan', { p: { status_nikah: f.status_nikah, lembaga_asal: f.lembaga_asal } }));
      if (!error && role === 'ustadz') ({ error } = await supabase.rpc('atur_tampil', { p_tampil: !!f.tampil }));
    } catch (e) { error = e; }
    setMsg(error ? `Profil belum tersimpan seluruhnya: ${error.message}. Coba simpan lagi.` : 'Profil tersimpan.');
    setSt(error ? 'diam' : 'ok'); setTimeout(() => setSt('diam'), 1800);
  };
  const ajukan = async () => {
    setVmsg('');
    const { error } = await supabase.rpc('ajukan_verifikasi', { p_dokumen: dok });
    if (error) return setVmsg(error.message);
    setVerif('diperiksa'); setVmsg('Pengajuan terkirim. Admin akan memeriksa.');
  };
  if (!role) return <p className={msg ? 'err' : 'mu'}>{msg || 'Memuat...'}</p>;
  const ustadz = role === 'ustadz'; const umur = hitungUmur(f.tgl_lahir);
  const wilayah = w => setF(prev => ({ ...prev, domisili: w.provinsi, kabupaten: w.kabupaten, kecamatan: w.kecamatan }));
  return (<>
    <h2>{ustadz ? 'Profil ustadz' : 'Profil lembaga'}</h2>
    <p className="mu">{ustadz ? 'Isi sesuai kebutuhan. Kolom boleh dikosongkan, tetapi profil lengkap lebih dipercaya.' : 'Data ini tampil di halaman lowongan Anda.'}</p>
    <KelengkapanProfil profil={f} role={role} />
    <h3>{ustadz ? 'Foto dan identitas' : 'Logo dan data lembaga'}</h3>
    <UnggahBerkas jenis="foto" path={f.foto_path} onChange={set('foto_path')} />
    <input placeholder={ustadz ? 'Nama lengkap' : 'Nama lembaga'} value={f.nama} onChange={s('nama')} />
    {ustadz && <>
      <label className="mu">Tanggal lahir {umur != null && <b>- umur {umur} tahun</b>}</label>
      <input type="date" max={new Date().toISOString().slice(0, 10)} value={f.tgl_lahir} onChange={s('tgl_lahir')} />
      <select value={f.status_nikah} onChange={s('status_nikah')}><option value="">Status pernikahan (opsional)</option><option value="menikah">Menikah</option><option value="belum menikah">Belum menikah</option></select></>}
    {!ustadz && <>
      <Sel v={f.jenis_lembaga} set={set('jenis_lembaga')} ph="Jenis lembaga" opsi={JENIS_LEMBAGA} />
      <input type="number" placeholder="Tahun berdiri" value={f.tahun_berdiri} onChange={s('tahun_berdiri')} /></>}
    <PilihWilayah provinsi={f.domisili} kabupaten={f.kabupaten} kecamatan={f.kecamatan} onChange={wilayah} denganKecamatan={!ustadz} labelProv={ustadz ? 'Domisili (provinsi)' : 'Provinsi'} />
    {!ustadz && <>
      <textarea rows={2} placeholder="Alamat lengkap (jalan, RT/RW, desa)" value={f.alamat} onChange={s('alamat')} />
      <input placeholder="Tautan Google Maps (tempel dari aplikasi Maps)" value={f.maps_url} onChange={s('maps_url')} /></>}
    <input placeholder="Nomor HP/WhatsApp, contoh: 08123456789" value={f.wa} onChange={s('wa')} />
    <input value={email} readOnly disabled aria-label="Email akun" title="Email akun" />
    <NomorLain nilai={f.wa_lain} onChange={set('wa_lain')} />
    {!ustadz && <>
      <input placeholder="Email atau telepon resmi lembaga" value={f.kontak_resmi} onChange={s('kontak_resmi')} />
      <input placeholder="Website (https://...)" value={f.website} onChange={s('website')} /></>}
    {ustadz && <>
      <h3>Pendidikan</h3>
      <div className="row"><Sel v={f.jenjang} set={set('jenjang')} ph="Jenjang" opsi={JENJANG} />
        <input type="number" placeholder="Tahun lulus" value={f.tahun_lulus} onChange={s('tahun_lulus')} /></div>
      <input placeholder="Institusi dan jurusan, contoh: UIN Bandung, PAI" value={f.pendidikan} onChange={s('pendidikan')} />
      <div className="row"><input placeholder="Pesantren / sanad" value={f.pesantren} onChange={s('pesantren')} /><input placeholder="Lembaga / yayasan" value={f.lembaga_asal} onChange={s('lembaga_asal')} /></div>
      <h3>Keahlian Islami</h3>
      <Centang opsi={KEMAMPUAN} nilai={f.kemampuan} onChange={set('kemampuan')} />
      <div className="row"><Sel v={f.tahsin} set={set('tahsin')} ph="Tahsin / tajwid" opsi={TAHSIN} />
        <Sel v={f.bahasa_arab} set={set('bahasa_arab')} ph="Bahasa Arab" opsi={BAHASA_ARAB} /></div>
      <input type="number" min="0" max="30" placeholder="Hafalan Quran (juz), boleh kosong" value={f.hafalan} onChange={s('hafalan')} />
      <textarea rows={2} placeholder="Keahlian lain" value={f.keahlian} onChange={s('keahlian')} />
      <h3>Pengalaman dan CV</h3>
      <textarea rows={3} placeholder="Pengalaman mengajar, mengimami, atau mengabdi" value={f.pengalaman} onChange={s('pengalaman')} />
      <label className="mu">CV (PDF) - dapat dilihat yayasan yang Anda lamar</label>
      <UnggahBerkas jenis="cv" path={f.cv_path} onChange={set('cv_path')} />
      <input placeholder="Atau tautan CV / portofolio (https://...)" value={f.cv_url} onChange={s('cv_url')} />
      <h3>Preferensi kerja</h3>
      <Centang opsi={JENIS_KERJA} nilai={f.pref_jenis} onChange={set('pref_jenis')} />
      <div className="row"><Sel v={f.ketersediaan} set={set('ketersediaan')} ph="Ketersediaan" opsi={KETERSEDIAAN} />
        <input placeholder="Harapan honor" value={f.honor_harapan} onChange={s('honor_harapan')} /></div></>}
    <h3>Media sosial</h3>
    <p className="mu">Isi nama akun saja (tanpa https://). Boleh dikosongkan.</p>
    {SOSMED.map(x => <input key={x.k} placeholder={`${x.n}, contoh: @namaakun`} value={f.sosmed[x.k] || ''} onChange={e => setF({ ...f, sosmed: { ...f.sosmed, [x.k]: e.target.value } })} />)}
    <h3>{ustadz ? 'Tentang saya' : 'Tentang lembaga'}</h3>
    <textarea rows={4} placeholder={ustadz ? 'Ringkasan diri dan tujuan kerja' : 'Kegiatan dan profil singkat lembaga'} value={f.bio} onChange={s('bio')} />
    {ustadz && <label style={{ display: 'flex', gap: 8, alignItems: 'center', margin: '4px 0 8px' }}>
      <input type="checkbox" style={{ width: 'auto', margin: 0 }} checked={!!f.tampil} onChange={e => setF({ ...f, tampil: e.target.checked })} /> Tampilkan profil saya agar bisa ditemukan yayasan</label>}
    <TombolMorph status={st} onClick={simpan}>Simpan profil</TombolMorph>
    {msg && <p className={msg === 'Profil tersimpan.' ? 'mu' : 'err'}>{msg}</p>}
    {!ustadz && <div className="card" style={{ marginTop: 14 }}>
      <b>Verifikasi lembaga</b>
      <p style={{ margin: '4px 0' }}><span className="tag">{STATUS_VERIF[verif]}</span></p>
      {verif === 'ditolak' && vcat && <p className="err">Catatan admin: {vcat}</p>}
      {verif !== 'terverifikasi' && <>
        <p className="mu">Simpan profil dulu (nama, alamat, WA). Lalu tempel tautan bukti, misalnya foto papan nama atau SK di Google Drive (bagikan sebagai Siapa saja yang memiliki tautan).</p>
        <input placeholder="Tautan bukti (https://...)" value={dok} onChange={e => setDok(e.target.value)} />
        <button className="sec" onClick={ajukan} disabled={verif === 'diperiksa'}>{verif === 'diperiksa' ? 'Menunggu pemeriksaan' : 'Ajukan verifikasi'}</button></>}
      {vmsg && <p className={vmsg.startsWith('Pengajuan') ? 'mu' : 'err'}>{vmsg}</p>}
    </div>}
    <h3>Notifikasi</h3>
    <PengaturanEmail />
    <AkunData />
    <button className="sec" onClick={async () => { await supabase.auth.signOut(); router.push('/'); }}>Keluar</button>
  </>);
}

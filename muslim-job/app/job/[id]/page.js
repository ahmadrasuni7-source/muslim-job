'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase, aman, urlPoster, linkLamar, hitungUmur, tglRelatif, pesanLamar, tautanWa } from '../../../lib/supabase';
import Sosmed from '../../../components/Sosmed';
import PilihWa from '../../../components/PilihWa';
import TombolMorph from '../../../components/TombolMorph';
import useAjakInfaq from '../../../components/useAjakInfaq';
import { Bagikan, Simpan } from '../../../components/Ikon';
const ALASAN = ['Lowongan palsu atau penipuan', 'Meminta uang dari pelamar', 'Informasi menyesatkan atau diskriminatif', 'Lainnya'];
const Bagian = ({ judul, isi }) => isi ? <><b>{judul}</b><p style={{ whiteSpace: 'pre-line', marginTop: 4 }}>{isi}</p></> : null;
export default function Detail() {
  const { id } = useParams(); const router = useRouter(); const ajak = useAjakInfaq('Tutup dan lanjut melamar');
  const [j, setJ] = useState(null); const [me, setMe] = useState(null); const [lain, setLain] = useState([]);
  const [tersimpan, setTersimpan] = useState(false); const [pop, setPop] = useState(0);
  const [msg, setMsg] = useState(''); const [ok, setOk] = useState(false); const [sibuk, setSibuk] = useState(false); const [st, setSt] = useState('diam'); const [pilih, setPilih] = useState(null);
  const [lapor, setLapor] = useState(false); const [alasan, setAlasan] = useState(ALASAN[0]); const [detail, setDetail] = useState('');
  useEffect(() => {
    (async () => {
      const { data: job } = await supabase.from('jobs_public').select('*').eq('id', id).single();
      setJ(job || false);
      if (job) supabase.from('jobs_public').select('id,judul,daerah,gaji').eq('lembaga_id', job.lembaga_id).neq('id', job.id).limit(5).then(({ data }) => setLain(data || []));
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const { data: p } = await supabase.from('profiles').select('role,nama,domisili,tgl_lahir').eq('id', session.user.id).single();
        setMe(p ? { ...p, uid: session.user.id } : null);
        if (p?.role === 'ustadz') supabase.rpc('apakah_tersimpan', { p_job: Number(id) }).then(({ data }) => setTersimpan(!!data));
      }
    })();
  }, [id]);
  const yayasan = me?.role === 'yayasan';
  const tangani = (error) => { setMsg(error.message); if (error.message.includes('masuk')) router.push('/login'); };
  const simpanLowongan = async () => {
    if (!me) return router.push('/login');
    const { data, error } = await supabase.rpc('simpan_lowongan_toggle', { p_job: Number(id) });
    if (error) return tangani(error);
    setTersimpan(!!data); setPop(x => x + 1);
  };
  const lamar = async () => {
    setMsg('');
    if (!me) return router.push('/login');
    await ajak.tanya();
    setSibuk(true); setSt('proses');
    const { error } = await supabase.rpc('lamar', { p_job: Number(id), p_pesan: '' });
    if (error && !error.message.includes('sudah melamar')) { setSibuk(false); setSt('diam'); return tangani(error); }
    const { data: nomor } = await supabase.rpc('kontak_lowongan', { p_job: Number(id) });
    setSibuk(false);
    if (!nomor?.length) { setSt('diam'); return setMsg('Lamaran tercatat, tetapi nomor kontak lembaga belum tersedia.'); }
    setOk(true);
    const pesan = pesanLamar({ nama: me.nama, umur: hitungUmur(me.tgl_lahir), domisili: me.domisili, judul: j.judul, lembaga: j.yayasan,
      link: `${window.location.origin}/ustadz/${me.uid}` });
    setSt('ok');
    if (nomor.length === 1) setTimeout(() => { window.location.href = tautanWa(nomor[0], pesan); }, 800);
    else setPilih({ nomor, pesan });
  };
  const kirimLapor = async () => {
    const { error } = await supabase.rpc('lapor_lowongan', { p_job: Number(id), p_alasan: alasan, p_detail: detail });
    if (error) return tangani(error);
    setLapor(false); setOk(true); setMsg('Laporan diterima. Terima kasih, admin akan memeriksa.');
  };
  const bagikan = () => {
    const t = `Lowongan: ${j.judul} (${j.daerah})\nGaji: ${j.gaji || '-'}\n${window.location.origin}/job/${id}`;
    window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank');
  };
  if (j === null) return <div className="card skel" style={{ height: 220 }} />;
  if (j === false) return <p className="mu">Lowongan tidak ditemukan atau sudah ditutup.</p>;
  const alamat = [j.alamat_lembaga, j.kecamatan_lembaga, j.kabupaten_lembaga].filter(Boolean).join(', ');
  return (<>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
      <h2 style={{ margin: '0 0 4px' }}>{j.judul}</h2>
      <div style={{ display: 'flex', gap: 6, flex: '0 0 auto' }}>
        {!yayasan && <button key={pop} className={`ikon${pop ? ' pop' : ''}`} onClick={simpanLowongan} aria-label={tersimpan ? 'Hapus dari tersimpan' : 'Simpan lowongan'}><Simpan on={tersimpan} /></button>}
        <button className="ikon" onClick={bagikan} aria-label="Bagikan lowongan"><Bagikan /></button>
      </div>
    </div>
    <div className="mu">{j.yayasan} - {[j.kota, j.daerah].filter(Boolean).join(', ')} - diunggah {tglRelatif(j.created_at)}</div>
    <div style={{ margin: '8px 0' }}>
      <span className="tag">{j.kategori}</span>{j.jenis_kerja && <span className="tag">{j.jenis_kerja}</span>}
      {j.jumlah > 1 && <span className="tag">{j.jumlah} posisi</span>}{j.jarak_jauh && <span className="tag">Jarak jauh</span>}
      {j.fasilitas_tag?.map(t => <span key={t} className="tag">{t}</span>)}
      {j.verified ? <span className="tag">Terverifikasi</span> : <span className="tag" style={{ opacity: .6 }}>Belum verifikasi</span>}</div>
    <p className="gaji">{j.gaji}</p>
    {j.poster_path && <a href={urlPoster(j.poster_path)} target="_blank" rel="noopener noreferrer"><img src={urlPoster(j.poster_path)} alt="Poster lowongan" loading="lazy" className="muncul" style={{ width: '100%', borderRadius: 12, margin: '8px 0' }} /></a>}
    {j.batas_daftar && <p className="mu">Batas pendaftaran: {new Date(j.batas_daftar).toLocaleDateString('id-ID')}</p>}
    <Bagian judul="Tanggung jawab" isi={j.tanggung_jawab} />
    <Bagian judul="Persyaratan" isi={j.syarat} />
    <Bagian judul="Fasilitas" isi={j.fasilitas} />
    {linkLamar(j.link_daftar) && <div className="card" style={{ marginTop: 12 }}><b>Cara melamar lain</b>
      <p style={{ margin: '4px 0 0' }}><a href={linkLamar(j.link_daftar)} target="_blank" rel="noopener noreferrer"><u>{j.link_daftar}</u></a></p></div>}
    {(j.jenis_lembaga || j.tentang_lembaga || alamat || Object.values(j.sosmed_lembaga || {}).some(Boolean)) && <div className="card" style={{ marginTop: 12 }}>
      <b>Tentang {j.yayasan}</b>
      <div className="mu">{[j.jenis_lembaga, j.tahun_berdiri && `berdiri ${j.tahun_berdiri}`].filter(Boolean).join(' - ')}</div>
      {alamat && <p style={{ margin: '6px 0 0' }}>{alamat}</p>}
      {aman(j.maps_lembaga) && <p style={{ margin: '4px 0 0' }}><a href={aman(j.maps_lembaga)} target="_blank" rel="noopener noreferrer"><u>Lihat lokasi di Google Maps</u></a></p>}
      {j.tentang_lembaga && <p style={{ margin: '6px 0 0', whiteSpace: 'pre-line' }}>{j.tentang_lembaga}</p>}
      {aman(j.website) && <p style={{ margin: '6px 0 0' }}><a href={aman(j.website)} target="_blank" rel="noopener noreferrer"><u>Website</u></a></p>}
      <Sosmed data={j.sosmed_lembaga} />
    </div>}
    {!yayasan && <TombolMorph status={st} onClick={lamar}>Lamar sekarang</TombolMorph>}
    {!yayasan && <p className="mu" style={{ margin: '6px 0 0' }}>Anda akan diarahkan ke WhatsApp dengan pesan perkenalan yang sopan.</p>}
    {pilih && <PilihWa nomor={pilih.nomor} pesan={pilih.pesan} />}
    {ajak.sheet}
    {msg && <p className={ok ? 'mu' : 'err'}>{msg} {msg.includes('profil') && <Link href="/profil"><u>Buka profil</u></Link>}</p>}
    {lain.length > 0 && <><h3 style={{ marginTop: 20 }}>Lowongan lain dari {j.yayasan}</h3>
      {lain.map(x => <Link key={x.id} href={`/job/${x.id}`} className="card"><b>{x.judul}</b><div className="mu">{x.daerah}</div><div className="gaji">{x.gaji}</div></Link>)}</>}
    {!lapor ? <p className="mu" style={{ textAlign: 'center', marginTop: 16 }}><a href="#" onClick={e => { e.preventDefault(); setLapor(true); }}><u>Laporkan lowongan ini</u></a></p>
      : <div className="card" style={{ marginTop: 16 }}>
          <b>Laporkan lowongan</b>
          <select value={alasan} onChange={e => setAlasan(e.target.value)} style={{ marginTop: 8 }}>{ALASAN.map(x => <option key={x}>{x}</option>)}</select>
          <textarea rows={3} placeholder="Keterangan tambahan" value={detail} onChange={e => setDetail(e.target.value)} />
          <button onClick={kirimLapor}>Kirim laporan</button><button className="sec" onClick={() => setLapor(false)}>Batal</button>
        </div>}
  </>);
}

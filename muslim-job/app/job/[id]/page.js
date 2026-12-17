'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase, aman, urlPoster, linkLamar } from '../../../lib/supabase';
import Sosmed from '../../../components/Sosmed';
const ALASAN = ['Lowongan palsu atau penipuan', 'Meminta uang dari pelamar', 'Informasi menyesatkan atau diskriminatif', 'Lainnya'];
const Bagian = ({ judul, isi }) => isi ? <><b>{judul}</b><p style={{ whiteSpace: 'pre-line', marginTop: 4 }}>{isi}</p></> : null;
export default function Detail() {
  const { id } = useParams(); const router = useRouter();
  const [j, setJ] = useState(null); const [wa, setWa] = useState(null); const [pesan, setPesan] = useState('');
  const [msg, setMsg] = useState(''); const [ok, setOk] = useState(false);
  const [tersimpan, setTersimpan] = useState(false); const [lain, setLain] = useState([]);
  const [lapor, setLapor] = useState(false); const [alasan, setAlasan] = useState(ALASAN[0]); const [detail, setDetail] = useState('');
  useEffect(() => { supabase.from('jobs_public').select('*').eq('id', id).single().then(({ data }) => {
    setJ(data || false);
    if (data) supabase.from('jobs_public').select('id,judul,daerah,gaji').eq('lembaga_id', data.lembaga_id).neq('id', data.id).limit(5).then(({ data: d }) => setLain(d || []));
  }); }, [id]);
  useEffect(() => { supabase.rpc('apakah_tersimpan', { p_job: Number(id) }).then(({ data }) => setTersimpan(!!data)); }, [id]);
  const simpanLowongan = async () => {
    const { data, error } = await supabase.rpc('simpan_lowongan_toggle', { p_job: Number(id) });
    if (error) return tangani(error);
    setTersimpan(!!data);
  };
  const tangani = (error) => {
    setMsg(error.message);
    if (error.message.includes('masuk')) router.push('/login');
  };
  const lamar = async () => {
    setMsg('');
    const { error } = await supabase.rpc('lamar', { p_job: Number(id), p_pesan: pesan });
    if (error) return tangani(error);
    setOk(true); setMsg('Lamaran terkirim. Pantau statusnya di menu Lamaran saya.');
  };
  const lihatWa = async () => {
    setMsg('');
    const { data, error } = await supabase.rpc('pakai_koin', { p_job: Number(id), p_jenis: 'wa' });
    if (error) return tangani(error);
    setWa(data);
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
  if (j === null) return <p className="mu">Memuat...</p>;
  if (j === false) return <p className="mu">Lowongan tidak ditemukan atau sudah ditutup.</p>;
  return (<>
    <h2 style={{ marginBottom: 4 }}>{j.judul}</h2>
    <div className="mu">{j.yayasan} - {[j.kota, j.daerah].filter(Boolean).join(', ')}</div>
    <div style={{ margin: '8px 0' }}>
      <span className="tag">{j.kategori}</span>{j.jenis_kerja && <span className="tag">{j.jenis_kerja}</span>}
      {j.jumlah > 1 && <span className="tag">{j.jumlah} posisi</span>}{j.jarak_jauh && <span className="tag">Jarak jauh</span>}{j.fasilitas_tag?.map(t => <span key={t} className="tag">{t}</span>)}
      {j.verified ? <span className="tag">Terverifikasi</span> : <span className="tag" style={{ opacity: .6 }}>Belum verifikasi</span>}</div>
    <p className="gaji">{j.gaji}</p>
    {j.poster_path && <a href={urlPoster(j.poster_path)} target="_blank" rel="noopener noreferrer"><img src={urlPoster(j.poster_path)} alt="Poster lowongan" loading="lazy" style={{ width: '100%', borderRadius: 12, margin: '8px 0' }} /></a>}
    {j.batas_daftar && <p className="mu">Batas pendaftaran: {new Date(j.batas_daftar).toLocaleDateString('id-ID')}</p>}
    <Bagian judul="Tanggung jawab" isi={j.tanggung_jawab} />
    <Bagian judul="Persyaratan" isi={j.syarat} />
    <Bagian judul="Fasilitas" isi={j.fasilitas} />
    {linkLamar(j.link_daftar) && <div className="card" style={{ marginTop: 12 }}><b>Cara melamar lain</b>
      <p style={{ margin: '4px 0 0' }}><a href={linkLamar(j.link_daftar)} target="_blank" rel="noopener noreferrer"><u>{j.link_daftar}</u></a></p></div>}
    {(j.jenis_lembaga || j.tentang_lembaga || Object.values(j.sosmed_lembaga || {}).some(Boolean)) && <div className="card" style={{ marginTop: 12 }}>
      <b>Tentang {j.yayasan}</b>
      <div className="mu">{[j.jenis_lembaga, j.tahun_berdiri && `berdiri ${j.tahun_berdiri}`].filter(Boolean).join(' - ')}</div>
      {j.tentang_lembaga && <p style={{ margin: '6px 0 0', whiteSpace: 'pre-line' }}>{j.tentang_lembaga}</p>}
      {aman(j.website) && <p style={{ margin: '6px 0 0' }}><a href={aman(j.website)} target="_blank" rel="noopener noreferrer"><u>Website</u></a></p>}
      <Sosmed data={j.sosmed_lembaga} />
    </div>}
    {!ok && <textarea rows={3} placeholder="Pesan singkat untuk yayasan (boleh dikosongkan)" value={pesan} onChange={e => setPesan(e.target.value)} />}
    <button onClick={lamar} disabled={ok}>{ok ? 'Sudah dilamar' : 'Lamar sekarang'}</button>
    {wa ? <a href={`https://wa.me/${wa}`}><button>Chat WhatsApp: +{wa}</button></a>
        : <button className="sec" onClick={lihatWa}>Lihat nomor WA</button>}
    <button className="sec" onClick={simpanLowongan}>{tersimpan ? 'Tersimpan (ketuk untuk hapus)' : 'Simpan lowongan'}</button>
    <button className="sec" onClick={bagikan}>Bagikan ke WhatsApp</button>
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

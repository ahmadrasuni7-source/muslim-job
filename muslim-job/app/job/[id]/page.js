'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
export default function Detail() {
  const { id } = useParams(); const router = useRouter();
  const [j, setJ] = useState(null); const [wa, setWa] = useState(null); const [msg, setMsg] = useState(''); const [ok, setOk] = useState(false);
  useEffect(() => { supabase.from('jobs_public').select('*').eq('id', id).single().then(({ data }) => setJ(data)); }, [id]);
  const pakai = async (jenis) => {
    setMsg('');
    const { data, error } = await supabase.rpc('pakai_koin', { p_job: Number(id), p_jenis: jenis });
    if (error) { setMsg(error.message); if (error.message.includes('masuk')) router.push('/login'); return; }
    if (jenis === 'wa') setWa(data); else { setOk(true); setMsg('Lamaran terkirim. Yayasan dapat melihat profil Anda.'); }
  };
  const bagikan = () => {
    const t = `Lowongan: ${j.judul} (${j.daerah})\nGaji: ${j.gaji || '-'}\n${window.location.origin}/job/${id}`;
    window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank');
  };
  if (!j) return <p className="mu">Memuat...</p>;
  return (<>
    <h2>{j.judul}</h2><div className="mu">{j.yayasan} - {j.daerah}</div>
    <p className="gaji">{j.gaji}</p><b>Persyaratan</b><p style={{ whiteSpace: 'pre-line' }}>{j.syarat}</p>
    <button onClick={() => pakai('apply')} disabled={ok}>{ok ? 'Sudah dilamar' : 'Lamar sekarang'}</button>
    {wa ? <a href={`https://wa.me/${wa}`}><button>Chat WhatsApp: +{wa}</button></a>
        : <button className="sec" onClick={() => pakai('wa')}>Lihat nomor WA</button>}
    <button className="sec" onClick={bagikan}>Bagikan ke WhatsApp</button>
    {msg && <p className={ok ? 'mu' : 'err'}>{msg} {msg.includes('profil') && <Link href="/profil"><u>Buka profil</u></Link>}</p>}
  </>);
}

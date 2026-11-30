'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
export default function Detail() {
  const { id } = useParams(); const router = useRouter();
  const [j, setJ] = useState(null); const [wa, setWa] = useState(null); const [msg, setMsg] = useState('');
  useEffect(() => { supabase.from('jobs_public').select('*').eq('id', id).single().then(({ data }) => setJ(data)); }, [id]);
  const pakai = async (jenis) => {
    setMsg('');
    const { data, error } = await supabase.rpc('pakai_koin', { p_job: Number(id), p_jenis: jenis });
    if (error) { setMsg(error.message); if (error.message.includes('masuk')) router.push('/login'); return; }
    if (jenis === 'wa') setWa(data); else setMsg('Lamaran terkirim. Yayasan akan melihat profil Anda.');
  };
  if (!j) return <p className="mu">Memuat...</p>;
  return (<>
    <h2>{j.judul}</h2><div className="mu">{j.yayasan} - {j.daerah}</div>
    <p className="gaji">{j.gaji}</p><b>Persyaratan</b><p style={{ whiteSpace: 'pre-line' }}>{j.syarat}</p>
    <button onClick={() => pakai('apply')}>Lamar (1 koin)</button>
    {wa ? <a href={`https://wa.me/${wa}`}><button>Chat WhatsApp: +{wa}</button></a>
        : <button className="sec" onClick={() => pakai('wa')}>Buka nomor WA (1 koin)</button>}
    {msg && <p className="err">{msg}</p>}
  </>);
}

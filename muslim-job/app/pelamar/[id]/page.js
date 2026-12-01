'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
export default function Pelamar() {
  const { id } = useParams(); const router = useRouter();
  const [list, setList] = useState(null); const [msg, setMsg] = useState('');
  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return router.push('/login');
      const { data, error } = await supabase.rpc('pelamar_lowongan', { p_job: Number(id) });
      if (error) return setMsg(error.message);
      setList(data || []);
    })();
  }, [id, router]);
  if (msg) return <p className="err">{msg}</p>;
  if (!list) return <p className="mu">Memuat...</p>;
  return (<>
    <h2>Pelamar ({list.length})</h2>
    {list.length === 0 && <p className="mu">Belum ada pelamar. Bagikan lowongan ini ke grup WhatsApp agar lebih cepat terisi.</p>}
    {list.map(p => (
      <div key={p.user_id} className="card">
        <b>{p.nama}</b>
        <div className="mu">{p.domisili || 'Domisili belum diisi'} - melamar {new Date(p.tgl).toLocaleDateString('id-ID')}</div>
        {p.pendidikan && <p style={{ margin: '8px 0 0' }}><b>Pendidikan:</b> {p.pendidikan}</p>}
        {p.pesantren && <p style={{ margin: '4px 0 0' }}><b>Pesantren/sanad:</b> {p.pesantren}</p>}
        {p.keahlian && <p style={{ margin: '4px 0 0' }}><b>Keahlian:</b> {p.keahlian}</p>}
        {p.hafalan != null && <p style={{ margin: '4px 0 0' }}><b>Hafalan:</b> {p.hafalan} juz</p>}
        {p.pengalaman && <p style={{ margin: '4px 0 0' }}><b>Pengalaman:</b> {p.pengalaman}</p>}
        {p.bio && <p style={{ margin: '4px 0 0' }} className="mu">{p.bio}</p>}
        <a href={`https://wa.me/${p.wa}`}><button className="wa">Chat WhatsApp</button></a>
      </div>))}
  </>);
}

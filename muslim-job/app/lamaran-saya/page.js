'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, STATUS_LABEL } from '../../lib/supabase';
export default function LamaranSaya() {
  const router = useRouter(); const [list, setList] = useState(null); const [msg, setMsg] = useState('');
  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return router.push('/login');
      const { data, error } = await supabase.rpc('lamaran_saya');
      if (error) return setMsg(error.message);
      setList(data || []);
    })();
  }, [router]);
  if (msg) return <p className="err">{msg}</p>;
  if (!list) return <p className="mu">Memuat...</p>;
  return (<>
    <h2>Lamaran saya</h2>
    {list.length === 0 && <p className="mu">Belum ada lamaran. <Link href="/"><u>Cari lowongan</u></Link></p>}
    {list.map(a => (
      <Link key={a.id} href={`/job/${a.job_id}`} className="card">
        <b>{a.judul}</b><div className="mu">{a.yayasan} - {a.daerah}</div>
        <div style={{ marginTop: 6 }}><span className="tag">{STATUS_LABEL[a.status] || a.status}</span></div>
        <div className="mu">Dilamar {new Date(a.tgl).toLocaleDateString('id-ID')}{a.diperbarui && a.status !== 'Applied' ? ` - diperbarui ${new Date(a.diperbarui).toLocaleDateString('id-ID')}` : ''}</div>
      </Link>))}
  </>);
}
